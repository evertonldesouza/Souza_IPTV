import React, { useState } from 'react';
import { Play, ChevronRight, Tv } from 'lucide-react';
import type { Channel, MediaItem } from '../types';
import { HERO_ITEMS, CATALOG_ITEMS, COLLECTIONS } from '../lib/catalog';

interface HomeViewProps {
  onPlayMedia: (item: MediaItem) => void;
  onPlayChannel: (channel: Channel) => void;
  channels: Channel[];
  onNavigateSection: (section: 'explorar' | 'canais' | 'colecoes') => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onPlayMedia,
  onPlayChannel,
  channels,
  onNavigateSection,
}) => {
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const hero = HERO_ITEMS[activeHeroIndex] || HERO_ITEMS[0];

  const emAltaItems = CATALOG_ITEMS.slice(0, 8);

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Hero Spotlight (Fiel à imagem de referência!) */}
      <section className="relative min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] rounded-3xl overflow-hidden bg-black border border-[#1a2233]">
        {/* Imagem de Fundo com Fade Escuro Cinematográfico */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{
            backgroundImage: `url(${hero.backdrop})`,
            backgroundPosition: 'center 20%',
          }}
        >
          {/* Gradients para deixar o texto perfeitamente legível */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0d14] via-[#0a0d14]/85 to-transparent sm:w-2/3" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-transparent to-[#0a0d14]/40" />
        </div>

        {/* Conteúdo do Hero */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-14 flex flex-col justify-between h-full max-w-2xl min-h-[420px] sm:min-h-[480px] lg:min-h-[520px]">
          {/* Seletor de Títulos em Destaque (como na referência) */}
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-400">
            {HERO_ITEMS.map((item, index) => {
              const isActive = index === activeHeroIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveHeroIndex(index)}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer text-left ${
                    isActive
                      ? 'bg-white/15 text-white font-bold backdrop-blur-md border border-white/20'
                      : 'hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>

          {/* Detalhes do Item Ativo */}
          <div className="space-y-4 my-auto pt-6">
            <div className="flex items-center gap-2 text-xs text-rose-400 font-semibold tracking-wide uppercase">
              <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/30 text-[10px]">
                {hero.category}
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">{hero.year}</span>
              {hero.duration && (
                <>
                  <span>•</span>
                  <span className="text-slate-300">{hero.duration}</span>
                </>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              {hero.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed line-clamp-3 max-w-xl">
              {hero.description}
            </p>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={() => onPlayMedia(hero)}
                className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-xl shadow-rose-500/30 transition transform active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Assistir
              </button>

              <button
                onClick={() => onNavigateSection('explorar')}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition backdrop-blur-md cursor-pointer"
              >
                Mais Detalhes
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-4">
            Disponível para reprodução no PC e Android
          </div>
        </div>
      </section>

      {/* Seção Em Alta (Poster Cards estilo Netflix / Megaflix) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">Em Alta</h2>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <button
            onClick={() => onNavigateSection('explorar')}
            className="text-xs font-semibold text-slate-400 hover:text-rose-400 flex items-center gap-1 transition cursor-pointer"
          >
            <span>Ver Mais</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grade de Posters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {emAltaItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onPlayMedia(item)}
              className="group cursor-pointer select-none space-y-2"
            >
              <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-slate-900 border border-[#1a2233] transition-all duration-300 group-hover:scale-105 group-hover:shadow-2xl group-hover:shadow-rose-500/10 group-hover:border-rose-500/50">
                <img
                  src={item.poster}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Badge Ano e Tipo */}
                <div className="absolute top-2 left-2 flex items-center gap-1 text-[10px] font-semibold text-white">
                  <span className="px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md">
                    {item.year}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/80 backdrop-blur-md uppercase text-[9px]">
                    {item.type}
                  </span>
                </div>

                {/* Hover Play Icon */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-11 h-11 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/40 transform scale-90 group-hover:scale-100 transition">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-200 group-hover:text-rose-400 truncate transition">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-500 truncate">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seção TV Ao Vivo / Canais do iptv-org */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              TV Ao Vivo em Destaque
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
              iptv-org
            </span>
          </div>
          <button
            onClick={() => onNavigateSection('canais')}
            className="text-xs font-semibold text-slate-400 hover:text-rose-400 flex items-center gap-1 transition cursor-pointer"
          >
            <span>Ver Todos os Canais</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grade de Canais com indicador Ao Vivo */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {channels.slice(0, 12).map((ch) => (
            <div
              key={ch.id}
              onClick={() => onPlayChannel(ch)}
              className="group p-3 rounded-2xl bg-[#0e1320] border border-[#1a2233] hover:border-rose-500/50 hover:bg-[#141b2e] transition cursor-pointer flex flex-col justify-between gap-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  AO VIVO
                </span>
                {ch.resolution && (
                  <span className="text-[10px] font-mono text-slate-400 px-1 rounded bg-slate-800">
                    {ch.resolution}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 my-1">
                {ch.logo ? (
                  <img
                    src={ch.logo}
                    alt=""
                    onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                    className="w-10 h-10 object-contain rounded-lg bg-black/40 p-1 border border-slate-800 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/25 flex items-center justify-center font-bold text-xs shrink-0">
                    {ch.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white truncate group-hover:text-rose-400 transition">
                    {ch.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">{ch.group}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#1a2233] flex items-center justify-between text-[11px] text-slate-500">
                <span>{ch.country || 'Global'}</span>
                <span className="text-rose-400 group-hover:translate-x-0.5 transition">
                  Assistir →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seção Coleções & Sagas em Destaque */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Coleções & Sagas
            </h2>
          </div>
          <button
            onClick={() => onNavigateSection('colecoes')}
            className="text-xs font-semibold text-slate-400 hover:text-rose-400 flex items-center gap-1 transition cursor-pointer"
          >
            <span>Ver Coleções</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COLLECTIONS.map((col) => (
            <div
              key={col.id}
              onClick={() => onNavigateSection('colecoes')}
              className="group relative h-44 rounded-2xl overflow-hidden cursor-pointer border border-[#1a2233] hover:border-rose-500/50 transition"
            >
              <img
                src={col.backdrop}
                alt={col.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent p-5 flex flex-col justify-end">
                <span className="text-[10px] font-bold uppercase text-rose-400 mb-1">
                  Coleção Completa
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-rose-400 transition">
                  {col.title}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{col.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
