export type StreamFormat = 'hls' | 'dash' | 'video' | 'other';

export interface Channel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  banner?: string;
  group: string;
  tvgId?: string;
  country?: string;
  language?: string;
  resolution?: string;
  referrer?: string;
  userAgent?: string;
  geoBlocked: boolean;
  not247: boolean;
  format: StreamFormat;
  sourceId: string;
  description?: string;
  category?: string;
  epgCurrent?: string;
  epgNext?: string;
}

export interface MediaItem {
  id: string;
  title: string;
  originalTitle?: string;
  type: 'filme' | 'serie' | 'canal';
  category: string;
  genre: string[];
  year: number;
  duration?: string;
  rating?: string;
  poster: string;
  backdrop: string;
  description: string;
  streamUrl: string;
  channel?: Channel;
  collection?: string;
  featured?: boolean;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  backdrop: string;
  items: MediaItem[];
}

export interface PlaylistPreset {
  id: string;
  name: string;
  description: string;
  url: string;
  badge?: string;
  flag?: string;
}

export interface CustomSource {
  id: string;
  name: string;
  url: string;
  addedAt: number;
}

export type NavSection = 'home' | 'explorar' | 'canais' | 'colecoes' | 'favoritos' | 'fontes';

export type TabId = 'channels' | 'favorites' | 'sources';

export interface PlaylistCache {
  sourceId: string;
  sourceName: string;
  channels: Channel[];
  fetchedAt: number;
}
