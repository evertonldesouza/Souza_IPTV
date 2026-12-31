export type StreamFormat = 'hls' | 'dash' | 'video' | 'other';

export interface Channel {
  /** Identificador estável (derivado da fonte + nome + URL) */
  id: string;
  name: string;
  url: string;
  logo?: string;
  group: string;
  tvgId?: string;
  country?: string;
  language?: string;
  resolution?: string;
  /** Cabeçalho Referer exigido por algumas emissoras (#EXTVLCOPT) */
  referrer?: string;
  userAgent?: string;
  geoBlocked: boolean;
  not247: boolean;
  format: StreamFormat;
  sourceId: string;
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

export type TabId = 'channels' | 'favorites' | 'sources';

export interface PlaylistCache {
  sourceId: string;
  sourceName: string;
  channels: Channel[];
  fetchedAt: number;
}
