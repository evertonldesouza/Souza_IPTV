import type { Channel, StreamFormat } from '../types';

/** Hash FNV-1a curto e determinístico para ids estáveis entre sessões */
function hashId(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Separa atributos do título em uma linha #EXTINF, respeitando aspas */
function splitInfo(line: string): { attributes: string; title: string } {
  let inQuote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuote) {
      if (ch === inQuote) inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === ',') {
      return { attributes: line.slice(0, i), title: line.slice(i + 1).trim() };
    }
  }
  return { attributes: line, title: '' };
}

function parseAttributes(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(raw)) !== null) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

function detectFormat(url: string): StreamFormat {
  const path = url.split(/[?#]/)[0].toLowerCase();
  if (path.endsWith('.m3u8') || /\/hls\b|\bhls\//.test(path)) return 'hls';
  if (path.endsWith('.mpd')) return 'dash';
  if (/\.(mp4|m4v|webm|ogg|ogv|mov)(\?|$)/i.test(url)) return 'video';
  if (/\.(mp3|aac|ogg|wav)(\?|$)/i.test(url)) return 'video';
  return 'other';
}

function cleanTitle(title: string): {
  name: string;
  resolution?: string;
  geoBlocked: boolean;
  not247: boolean;
} {
  let name = title.trim();
  let resolution: string | undefined;
  let geoBlocked = false;
  let not247 = false;

  name = name.replace(/\(([0-9]{3,4})p\)/i, (_, res: string) => {
    resolution = `${res}p`;
    return '';
  });
  name = name.replace(/\[geo-?blocked\]/i, () => {
    geoBlocked = true;
    return '';
  });
  name = name.replace(/\[not\s*24\/7\]/i, () => {
    not247 = true;
    return '';
  });
  name = name.replace(/\s*\[[^\]]+\]\s*/g, ' ');
  name = name.replace(/\s+/g, ' ').trim();

  return { name: name || title.trim(), resolution, geoBlocked, not247 };
}

/**
 * Faz o parse de playlists M3U / M3U8 no formato usado pelo iptv-org
 * (#EXTM3U, #EXTINF, #EXTGRP, #EXTVLCOPT, #KODIPROP).
 */
export function parseM3U(content: string, sourceId: string): Channel[] {
  const lines = content.split(/\r?\n/);
  const channels: Channel[] = [];

  let pending: {
    duration: number;
    attrs: Record<string, string>;
    title: string;
    extraGroup?: string;
    referrer?: string;
    userAgent?: string;
  } | null = null;

  const commit = (url: string) => {
    if (!pending) return;
    const { name, resolution, geoBlocked, not247 } = cleanTitle(pending.title);
    const attrs = pending.attrs;
    const group =
      pending.extraGroup ||
      attrs['group-title'] ||
      attrs['tvg-group'] ||
      'Sem categoria';

    channels.push({
      id: hashId(`${sourceId}|${url}|${name}`),
      name,
      url,
      logo: attrs['tvg-logo'] || undefined,
      group,
      tvgId: attrs['tvg-id'] || undefined,
      country: (attrs['tvg-country'] || '').toUpperCase() || undefined,
      language: attrs['tvg-language'] || undefined,
      resolution: resolution || (attrs['tvg-resolution'] || undefined),
      referrer: pending.referrer,
      userAgent: pending.userAgent,
      geoBlocked,
      not247,
      format: detectFormat(url),
      sourceId,
    });
    pending = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      const body = line.slice('#EXTINF:'.length);
      const duration = Number.parseFloat(body) || -1;
      const { attributes, title } = splitInfo(body);
      pending = {
        duration,
        attrs: parseAttributes(attributes),
        title,
        extraGroup: undefined,
        referrer: undefined,
        userAgent: undefined,
      };
      continue;
    }

    if (line.startsWith('#EXTGRP:')) {
      if (pending) pending.extraGroup = line.slice('#EXTGRP:'.length).trim();
      continue;
    }

    const vlcOpt = line.startsWith('#EXTVLCOPT:')
      ? line.slice('#EXTVLCOPT:'.length).trim()
      : line.startsWith('#KODIPROP:')
        ? line.slice('#KODIPROP:'.length).trim()
        : null;

    if (vlcOpt && pending) {
      const eq = vlcOpt.indexOf('=');
      if (eq > 0) {
        const key = vlcOpt.slice(0, eq).toLowerCase();
        const value = vlcOpt.slice(eq + 1).trim();
        if (key === 'http-referrer' || key === 'referrer') pending.referrer = value;
        if (key === 'http-user-agent' || key === 'user-agent') pending.userAgent = value;
      }
      continue;
    }

    if (line.startsWith('#')) continue;

    if (pending) {
      commit(line);
    } else {
      // Linha de URL sem #EXTINF: cria entrada básica
      const name = line.split('/').pop()?.split('?')[0] || line;
      channels.push({
        id: hashId(`${sourceId}|${line}|${name}`),
        name,
        url: line,
        group: 'Sem categoria',
        geoBlocked: false,
        not247: false,
        format: detectFormat(line),
        sourceId,
      });
    }
  }

  return channels;
}

/** Baixa uma playlist remota e valida que o conteúdo é realmente M3U */
export async function fetchPlaylist(
  url: string,
  sourceId: string,
  signal?: AbortSignal,
): Promise<Channel[]> {
  const response = await fetch(url, { signal, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Erro ${response.status} ao baixar a playlist.`);
  }
  const text = await response.text();
  if (!text.includes('#EXTM3U') && !text.includes('#EXTINF')) {
    throw new Error('A URL não retornou uma playlist M3U válida.');
  }
  const channels = parseM3U(text, sourceId);
  if (channels.length === 0) {
    throw new Error('A playlist não contém nenhum canal.');
  }
  return channels;
}

/** Formata uma contagem para exibição em pt-BR */
export function formatCount(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value);
}

/** Verifica se a URL é http:// (bloqueada em páginas HTTPS por mixed content) */
export function isInsecureStream(url: string): boolean {
  return url.startsWith('http://') && typeof window !== 'undefined' && window.location.protocol === 'https:';
}
