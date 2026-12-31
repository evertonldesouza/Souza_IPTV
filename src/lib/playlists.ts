import type { PlaylistPreset } from '../types';

const BASE = 'https://iptv-org.github.io/iptv';

export const DEMO_SOURCE_ID = 'demo';

export const DEMO_PRESET: PlaylistPreset = {
  id: DEMO_SOURCE_ID,
  name: 'Demonstração',
  description: 'Canais públicos de teste embutidos no app — funciona sem internet externa',
  url: './demo.m3u',
  badge: 'Offline',
  flag: '🧪',
};

export interface PresetGroup {
  title: string;
  items: PlaylistPreset[];
}

export const PRESET_GROUPS: PresetGroup[] = [
  {
    title: 'Destaques',
    items: [
      {
        id: 'brasil',
        name: 'Brasil',
        description: 'Todos os canais brasileiros da lista iptv-org',
        url: `${BASE}/countries/br.m3u`,
        badge: 'Popular',
        flag: '🇧🇷',
      },
      {
        id: 'portugal',
        name: 'Portugal',
        description: 'Canais portugueses',
        url: `${BASE}/countries/pt.m3u`,
        flag: '🇵🇹',
      },
      {
        id: 'all',
        name: 'Mundo inteiro',
        description: 'Lista completa com todos os canais públicos (milhares)',
        url: `${BASE}/index.m3u`,
        badge: 'Completa',
        flag: '🌍',
      },
      DEMO_PRESET,
    ],
  },
  {
    title: 'Por categoria',
    items: [
      { id: 'news', name: 'Notícias', description: 'Telejornais e canais de notícias', url: `${BASE}/categories/news.m3u` },
      { id: 'sports', name: 'Esportes', description: 'Canais esportivos ao vivo', url: `${BASE}/categories/sports.m3u` },
      { id: 'movies', name: 'Filmes', description: 'Canais de cinema', url: `${BASE}/categories/movies.m3u` },
      { id: 'series', name: 'Séries', description: 'Canais de séries', url: `${BASE}/categories/series.m3u` },
      { id: 'entertainment', name: 'Entretenimento', description: 'Variedades e entretenimento', url: `${BASE}/categories/entertainment.m3u` },
      { id: 'kids', name: 'Infantil', description: 'Desenhos e canais infantis', url: `${BASE}/categories/kids.m3u` },
      { id: 'music', name: 'Música', description: 'Clipes e canais musicais', url: `${BASE}/categories/music.m3u` },
      { id: 'documentary', name: 'Documentários', description: 'Canais de documentários', url: `${BASE}/categories/documentary.m3u` },
      { id: 'religious', name: 'Religiosos', description: 'Canais religiosos', url: `${BASE}/categories/religious.m3u` },
      { id: 'animation', name: 'Animação', description: 'Canais de animação', url: `${BASE}/categories/animation.m3u` },
    ],
  },
  {
    title: 'Outros países',
    items: [
      { id: 'us', name: 'Estados Unidos', description: 'Canais norte-americanos', url: `${BASE}/countries/us.m3u`, flag: '🇺🇸' },
      { id: 'es', name: 'Espanha', description: 'Canais espanhóis', url: `${BASE}/countries/es.m3u`, flag: '🇪🇸' },
      { id: 'ar', name: 'Argentina', description: 'Canais argentinos', url: `${BASE}/countries/ar.m3u`, flag: '🇦🇷' },
      { id: 'uk', name: 'Reino Unido', description: 'Canais britânicos', url: `${BASE}/countries/gb.m3u`, flag: '🇬🇧' },
      { id: 'fr', name: 'França', description: 'Canais franceses', url: `${BASE}/countries/fr.m3u`, flag: '🇫🇷' },
      { id: 'de', name: 'Alemanha', description: 'Canais alemães', url: `${BASE}/countries/de.m3u`, flag: '🇩🇪' },
      { id: 'jp', name: 'Japão', description: 'Canais japoneses', url: `${BASE}/countries/jp.m3u`, flag: '🇯🇵' },
    ],
  },
];

export const ALL_PRESETS: PlaylistPreset[] = PRESET_GROUPS.flatMap((g) => g.items);

export function findPreset(id: string): PlaylistPreset | undefined {
  return ALL_PRESETS.find((p) => p.id === id);
}
