import React, { useState } from 'react';
import { Play } from 'lucide-react';
import type { MediaItem } from '../types';
import { COLLECTIONS } from '../lib/catalog';

interface CollectionsViewProps {
  onPlayMedia: (item: MediaItem) => void;
}

export const CollectionsView: React.FC<CollectionsViewProps> = ({ onPlayMedia }) => {
  const [selectedSaga, setSelectedSaga] = useState<string>('todas');

  const visibleItems =
    selectedSaga === 'todas'
      ? COLLECTIONS.flatMap((c) => c.items)
      : COLLECTIONS.find((c) => c.id === selectedSaga)?.items || [];

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Breadcrumb e Título (Identico a image-4.png!) */}
      <div>
        <nav className="text-xs text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
          <span className="hover:text-slate-300">Home</span>
          <span>›</span>
          <span className="text-slate-300">Coleções</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Coleções
          </h1>

          {/* Filtro Saga = (como em image-4.png) */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121826] border border-[#1f293d] text-slate-300 text-xs">
            <span className="text-slate-500">Saga =</span>
            <select
              value={selectedSaga}
              onChange={(e) => setSelectedSaga(e.target.value)}
              className="bg-transparent text-white font-semibold outline-none cursor-pointer"
            >
              <option value="todas" className="bg-[#121826]">Todas as Sagas</option>
              {COLLECTIONS.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#121826]">
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grade de Filmes da Coleção Selecionada */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
        {visibleItems.map((item) => (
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
                <span className="px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-md">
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
    </div>
  );
};
