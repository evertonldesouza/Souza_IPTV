import { describe, it, expect } from 'vitest';
import { parseM3U, isInsecureStream } from '../src/lib/m3u';
import { addRecent, toSavedChannel } from '../src/lib/storage';
import type { Channel } from '../src/types';
import fs from 'node:fs';
import path from 'node:path';

describe('M3U Parser', () => {
  it('deve fazer o parse correto de canais com metadados tvg-* e tags iptv-org', () => {
    const raw = `
#EXTM3U
#EXTINF:-1 tvg-id="Globo.br@HD" tvg-name="TV Globo" tvg-logo="https://exemplo.com/globo.png" group-title="Geral" tvg-country="BR" tvg-language="por",TV Globo (1080p) [Not 24/7]
https://stream.exemplo.com/globo/playlist.m3u8
#EXTINF:-1 tvg-id="BandNews.br@SD" group-title="Notícias",BandNews (720p) [Geo-blocked]
#EXTVLCOPT:http-referrer=https://bandnews.com.br
http://stream.exemplo.com/bandnews.m3u8
`;

    const channels = parseM3U(raw, 'test-source');

    expect(channels).toHaveLength(2);

    const [globo, band] = channels;

    expect(globo.name).toBe('TV Globo');
    expect(globo.resolution).toBe('1080p');
    expect(globo.not247).toBe(true);
    expect(globo.geoBlocked).toBe(false);
    expect(globo.country).toBe('BR');
    expect(globo.group).toBe('Geral');
    expect(globo.format).toBe('hls');
    expect(globo.logo).toBe('https://exemplo.com/globo.png');

    expect(band.name).toBe('BandNews');
    expect(band.resolution).toBe('720p');
    expect(band.geoBlocked).toBe(true);
    expect(band.referrer).toBe('https://bandnews.com.br');
    expect(band.group).toBe('Notícias');
  });

  it('deve tolerar linhas vazias e comentários desconhecidos sem falhar', () => {
    const raw = `
#EXTM3U
#COMENTARIO QUALQUER
   
#EXTINF:-1,Canal Simples
https://cdn.exemplo.com/live.m3u8

`;
    const channels = parseM3U(raw, 'test');
    expect(channels).toHaveLength(1);
    expect(channels[0].name).toBe('Canal Simples');
    expect(channels[0].url).toBe('https://cdn.exemplo.com/live.m3u8');
    expect(channels[0].group).toBe('Sem categoria');
  });

  it('deve validar o arquivo public/demo.m3u empacotado', () => {
    const demoPath = path.resolve(__dirname, '../public/demo.m3u');
    const content = fs.readFileSync(demoPath, 'utf8');
    const channels = parseM3U(content, 'demo');

    expect(channels.length).toBeGreaterThanOrEqual(5);

    for (const ch of channels) {
      expect(ch.url).toMatch(/^https?:\/\//);
      expect(ch.name.length).toBeGreaterThan(0);
      expect(ch.group.length).toBeGreaterThan(0);
    }
  });
});

describe('Storage Helpers', () => {
  const dummyChannel: Channel = {
    id: 'ch-1',
    name: 'Canal 1',
    url: 'https://test.com/stream.m3u8',
    group: 'Geral',
    geoBlocked: false,
    not247: false,
    format: 'hls',
    sourceId: 'src-1',
  };

  it('toSavedChannel deve preservar os campos necessários', () => {
    const saved = toSavedChannel(dummyChannel);
    expect(saved.id).toBe('ch-1');
    expect(saved.name).toBe('Canal 1');
    expect(saved.url).toBe('https://test.com/stream.m3u8');
  });

  it('addRecent deve adicionar o canal mais recente ao topo sem duplicatas', () => {
    const saved1 = toSavedChannel(dummyChannel);
    const dummy2: Channel = { ...dummyChannel, id: 'ch-2', name: 'Canal 2' };
    const saved2 = toSavedChannel(dummy2);

    let list = addRecent([], dummyChannel);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe('ch-1');

    list = addRecent(list, dummy2);
    expect(list).toHaveLength(2);
    expect(list[0].id).toBe('ch-2');

    // Re-adicionando o canal 1: deve mover para o topo, mantendo tamanho 2
    list = addRecent(list, dummyChannel);
    expect(list).toHaveLength(2);
    expect(list[0].id).toBe('ch-1');
    expect(list[1].id).toBe('ch-2');
  });
});
