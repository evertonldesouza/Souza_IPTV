import type { Channel, CustomSource, PlaylistCache } from '../types';

const KEYS = {
  favorites: 'souza-iptv:favorites',
  recents: 'souza-iptv:recents',
  customSources: 'souza-iptv:custom-sources',
  selectedSource: 'souza-iptv:selected-source',
  volume: 'souza-iptv:volume',
  cache: 'souza-iptv:cache',
} as const;

/** Canal salvo nos favoritos/histórico (sem depender da playlist carregada) */
export type SavedChannel = Pick<
  Channel,
  'id' | 'name' | 'url' | 'logo' | 'group' | 'country' | 'language' | 'resolution' | 'referrer' | 'userAgent' | 'geoBlocked' | 'not247' | 'format' | 'sourceId'
>;

export function toSavedChannel(channel: Channel): SavedChannel {
  const { id, name, url, logo, group, country, language, resolution, referrer, userAgent, geoBlocked, not247, format, sourceId } = channel;
  return { id, name, url, logo, group, country, language, resolution, referrer, userAgent, geoBlocked, not247, format, sourceId };
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento cheio ou indisponível (modo privado): ignora sem quebrar o app
  }
}

export const storage = {
  getFavorites: (): SavedChannel[] => read<SavedChannel[]>(KEYS.favorites, []),
  setFavorites: (items: SavedChannel[]) => write(KEYS.favorites, items),

  getRecents: (): SavedChannel[] => read<SavedChannel[]>(KEYS.recents, []),
  setRecents: (items: SavedChannel[]) => write(KEYS.recents, items),

  getCustomSources: (): CustomSource[] => read<CustomSource[]>(KEYS.customSources, []),
  setCustomSources: (items: CustomSource[]) => write(KEYS.customSources, items),

  getSelectedSource: (): string => read<string>(KEYS.selectedSource, 'brasil'),
  setSelectedSource: (id: string) => write(KEYS.selectedSource, id),

  getVolume: (): number => read<number>(KEYS.volume, 0.8),
  setVolume: (volume: number) => write(KEYS.volume, volume),

  /** Cache em memória + localStorage da última playlist (evita baixar 10MB a cada abertura) */
  getCache: (sourceId: string): PlaylistCache | null => {
    const cache = read<PlaylistCache | null>(KEYS.cache, null);
    return cache && cache.sourceId === sourceId && Array.isArray(cache.channels) ? cache : null;
  },
  setCache: (cache: PlaylistCache) => write(KEYS.cache, cache),
};

export function addRecent(items: SavedChannel[], channel: Channel, limit = 30): SavedChannel[] {
  const saved = toSavedChannel(channel);
  return [saved, ...items.filter((item) => item.id !== saved.id)].slice(0, limit);
}
