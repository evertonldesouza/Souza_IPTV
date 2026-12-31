import React, { useState, useMemo } from 'react';
import { Film, Play } from 'lucide-react';
import type { MediaItem } from '../types';
import { CATALOG_ITEMS } from '../lib/catalog';

interface ExploreViewProps {
  onPlayMedia: (item: MediaItem) => void;
  searchQuery: string;
}

export const ExploreView: React.FC<ExploreViewProps> = ({ onPlayMedia, searchQuery }) => {
  const [selectedType, setSelectedType] = useState<string>('todos');
  const [selectedGenre, setSelectedGenre] = useState<string>('todos');
  const [selectedOrder, setSelectedOrder] = useState<string>('populares');

  // Filtra itens por tipo, gênero, busca e ordenação
  const filteredItems = useMemo(() => {
    let result = [...CATALOG_ITEMS];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.genre.some((g) => g.toLowerCase().includes(q)),
      );
    }

    if (selectedType !== 'todos') {
      result = result.filter((item) => item.type === selectedType);
    }

    if (selectedGenre !== 'todos') {
      result = result.filter((item) =>
        item.genre.some((g) => g.toLowerCase() === selectedGenre.toLowerCase()),
      );
    }

    if (selectedOrder === 'recentes') {
      result.sort((a, b) => b.year - a.year);
    } else if (selectedOrder === 'alfabetica') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [searchQuery, selectedType, selectedGenre, selectedOrder]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Breadcrumb e Título (Identico a image-2.png!) */}
      <div>
        <nav className="text-xs text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
          <span className="hover:text-slate-300">Home</span>
          <span>›</span>
          <span className="text-slate-300">Explorar</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Explorar
          </h1>

          {/* Menus de Filtro (Tipo, Gênero, Ordem) */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Filtro Tipo */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121826] border border-[#1f293d] text-slate-300">
              <span className="text-slate-500">Tipo =</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="todos" className="bg-[#121826]">Todos</option>
                <option value="filme" className="bg-[#121826]">Filme</option>
                <option value="serie" className="bg-[#121826]">Série</option>
              </select>
            </div>

            {/* Filtro Gênero */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121826] border border-[#1f293d] text-slate-300">
              <span className="text-slate-500">Gênero =</span>
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="todos" className="bg-[#121826]">Todos</option>
                <option value="Ação" className="bg-[#121826]">Ação</option>
                <option value="Comédia" className="bg-[#121826]">Comédia</option>
                <option value="Drama" className="bg-[#121826]">Drama</option>
                <option value="Suspense" className="bg-[#121826]">Suspense</option>
                <option value="Ficção Científica" className="bg-[#121826]">Ficção Científica</option>
                <option value="Romance" className="bg-[#121826]">Romance</option>
                <option value="Infantil" className="bg-[#121826]">Infantil</option>
                <option value="Documentário" className="bg-[#121826]">Documentário</option>
              </select>
            </div>

            {/* Filtro Ordem */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121826] border border-[#1f293d] text-slate-300">
              <span className="text-slate-500">Ordem =</span>
              <select
                value={selectedOrder}
                onChange={(e) => setSelectedOrder(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="populares" className="bg-[#121826]">Em Alta</option>
                <option value="recentes" className="bg-[#121826]">Ano / Recentes</option>
                <option value="alfabetica" className="bg-[#121826]">A - Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grade de Posters (6 colunas como no Megaflix) */}
      {filteredItems.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#0e1320] border border-[#1a2233]">
          <Film className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-white">Nenhum título encontrado</p>
          <p className="text-xs text-slate-400 mt-1">Tente ajustar os filtros ou termo de busca.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {filteredItems.map((item) => (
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
      )}
    </div>
  );
};
