/**
 * Abre o stream em um player externo no Android (VLC / MX Player).
 * Útil para streams HTTP bloqueados por mixed content ou que exigem
 * cabeçalhos que o navegador não consegue enviar.
 */
function buildAndroidIntent(url: string, pkg: string): string | null {
  try {
    const parsed = new URL(url);
    const scheme = parsed.protocol.replace(':', '');
    if (scheme !== 'http' && scheme !== 'https') return null;
    const rest = url.slice(parsed.protocol.length + 2);
    return `intent://${rest}#Intent;scheme=${scheme};package=${pkg};type=video/*;end`;
  } catch {
    return null;
  }
}

export function openInVlc(url: string): boolean {
  const intent = buildAndroidIntent(url, 'org.videolan.vlc');
  if (!intent) return false;
  window.location.href = intent;
  return true;
}

export function openInMxPlayer(url: string): boolean {
  const intent = buildAndroidIntent(url, 'com.mxtech.videoplayer.ad');
  if (!intent) return false;
  window.location.href = intent;
  return true;
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error('Área de transferência indisponível'));
}
