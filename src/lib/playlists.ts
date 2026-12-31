import type { PlaylistPreset } from '../types';

const BASE = 'https://iptv-org.github.io/iptv';

export const DEMO_SOURCE_ID = 'demo';

export const DEMO_PRESET: PlaylistPreset = {
  id: DEMO_SOURCE_ID,
  name: 'Demonstração (Offline)',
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
    title: 'Destaques & Países',
    items: [
      {
        id: 'brasil',
        name: 'Brasil (TV Aberta & Ao Vivo)',
        description: 'Todos os canais brasileiros públicos da lista iptv-org',
        url: `${BASE}/countries/br.m3u`,
        badge: 'Popular',
        flag: '🇧🇷',
      },
      {
        id: 'portugal',
        name: 'Portugal',
        description: 'Canais de televisão portugueses',
        url: `${BASE}/countries/pt.m3u`,
        flag: '🇵🇹',
      },
      {
        id: 'all',
        name: 'Mundo Inteiro (Completa)',
        description: 'Lista completa com milhares de canais públicos do mundo todo',
        url: `${BASE}/index.m3u`,
        badge: 'Milhares',
        flag: '🌍',
      },
      DEMO_PRESET,
    ],
  },
  {
    title: 'Filmes & Séries (Cinema, FAST & Maratona)',
    items: [
      {
        id: 'movies',
        name: 'Filmes & Cinema 24h (iptv-org)',
        description: 'Mais de 700 canais dedicados a cinema, filmes de ação, clássicos e lançamentos',
        url: `${BASE}/categories/movies.m3u`,
        badge: '700+ canais',
        flag: '🎬',
      },
      {
        id: 'series',
        name: 'Séries & Maratonas (iptv-org)',
        description: 'Mais de 450 canais com transmissões contínuas de séries de TV',
        url: `${BASE}/categories/series.m3u`,
        badge: '450+ canais',
        flag: '📺',
      },
      {
        id: 'pluto-br',
        name: 'Pluto TV Brasil (Filmes & FAST)',
        description: 'Canais 100% gratuitos da Pluto TV (Cine Sucessos, Ação, Comédia, Terror, Anime)',
        url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plutotv_br.m3u',
        badge: 'Gratuito',
        flag: '🍿',
      },
      {
        id: 'samsung-br',
        name: 'Samsung TV Plus Brasil',
        description: 'Canais FAST da Samsung no Brasil com filmes, séries e entretenimento',
        url: 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/samsungtvplus_br.m3u',
        badge: 'FAST TV',
        flag: '📡',
      },
      {
        id: 'nexonic-vod',
        name: 'Cinema Clássico & Domínio Público',
        description: 'Filmes históricos de domínio público, faroeste, noir, sci-fi e animações clássicas',
        url: 'https://nexonic-technologies.github.io/nexonic-iptv/playlists/vod/movies.m3u',
        badge: 'Livre',
        flag: '🎞️',
      },
    ],
  },
  {
    title: 'Por Categoria',
    items: [
      { id: 'news', name: 'Notícias & Jornalismo', description: 'Telejornais e canais de notícias 24 horas', url: `${BASE}/categories/news.m3u`, flag: '📰' },
      { id: 'sports', name: 'Esportes Ao Vivo', description: 'Canais esportivos, futebol, automobilismo e lutas', url: `${BASE}/categories/sports.m3u`, flag: '⚽' },
      { id: 'entertainment', name: 'Entretenimento & Variedades', description: 'Talk shows, reality shows e variedades', url: `${BASE}/categories/entertainment.m3u`, flag: '🎭' },
      { id: 'kids', name: 'Infantil & Desenhos', description: 'Desenhos animados e canais para toda a família', url: `${BASE}/categories/kids.m3u`, flag: '🧸' },
      { id: 'animation', name: 'Animação & Animes', description: 'Canais de animação e animes', url: `${BASE}/categories/animation.m3u`, flag: '🎨' },
      { id: 'music', name: 'Música & Clipes', description: 'Clipes, shows ao vivo e canais temáticos', url: `${BASE}/categories/music.m3u`, flag: '🎵' },
      { id: 'documentary', name: 'Documentários & Natureza', description: 'História, vida selvagem e ciência', url: `${BASE}/categories/documentary.m3u`, flag: '🦁' },
      { id: 'religious', name: 'Religiosos', description: 'Canais religiosos e mensagens de fé', url: `${BASE}/categories/religious.m3u`, flag: '🕊️' },
    ],
  },
  {
    title: 'Outros Países Populares',
    items: [
      { id: 'us', name: 'Estados Unidos', description: 'Canais norte-americanos', url: `${BASE}/countries/us.m3u`, flag: '🇺🇸' },
      { id: 'es', name: 'Espanha', description: 'Canais em espanhol', url: `${BASE}/countries/es.m3u`, flag: '🇪🇸' },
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

/**
 * Converte dados de login da API Xtream Codes em uma URL M3U padrão
 */
export function buildXtreamCodesUrl(server: string, username: string, password: string): string {
  let cleanServer = server.trim().replace(/\/+$/, '');
  if (!cleanServer.startsWith('http://') && !cleanServer.startsWith('https://')) {
    cleanServer = `http://${cleanServer}`;
  }
  const u = encodeURIComponent(username.trim());
  const p = encodeURIComponent(password.trim());
  return `${cleanServer}/get.php?username=${u}&password=${p}&type=m3u_plus&output=m3u8`;
}
