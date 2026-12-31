import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Filter, Layers } from 'lucide-react';
import type { Channel } from '../types';
import { ChannelCard } from './ChannelCard';
import { formatCount } from '../lib/m3u';

interface ChannelListProps {
  channels: Channel[];
  selectedChannel: Channel | null;
  favorites: { id: string }[];
  onSelectChannel: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
  isLoading?: boolean;
}

const PAGE_SIZE = 50;

export const ChannelList: React.FC<ChannelListProps> = ({
  channels,
  selectedChannel,
  favorites,
  onSelectChannel,
  onToggleFavorite,
  isLoading = false,
}) => {
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [page, setPage] = useState(1);

  // Extrai lista única de categorias / grupos ordenados por quantidade
  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ch of channels) {
      const g = ch.group || 'Geral';
      counts.set(g, (counts.get(g) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [channels]);

  // Filtra canais por texto (nome, grupo, país) e categoria
  const filteredChannels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return channels.filter((ch) => {
      if (selectedGroup !== 'ALL' && ch.group !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      return (
        ch.name.toLowerCase().includes(q) ||
        ch.group.toLowerCase().includes(q) ||
        (ch.country && ch.country.toLowerCase().includes(q)) ||
        (ch.language && ch.language.toLowerCase().includes(q))
      );
    });
  }, [channels, search, selectedGroup]);

  // Reseta paginação ao buscar ou trocar categoria
  useEffect(() => {
    setPage(1);
  }, [search, selectedGroup]);

  const pagedChannels = useMemo(() => {
    return filteredChannels.slice(0, page * PAGE_SIZE);
  }, [filteredChannels, page]);

  const hasMore = pagedChannels.length < filteredChannels.length;

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  return (
    <div className="flex flex-col h-full bg-slate-900/40 rounded-2xl border border-slate-800/80 backdrop-blur-md overflow-hidden">
      {/* Barra de Pesquisa */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-900/60">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar canais por nome, categoria ou país..."
            className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-950/80 border border-slate-700/60 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 transition outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
              title="Limpar pesquisa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Categorias (Pills horizontais com rolagem suave) */}
        <div className="flex items-center gap-1.5 overflow-x-auto mt-2.5 pt-0.5 pb-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedGroup('ALL')}
            className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
              selectedGroup === 'ALL'
                ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                : 'bg-slate-800/70 hover:bg-slate-800 text-slate-300 border border-slate-700/50'
            }`}
          >
            Todos ({formatCount(channels.length)})
          </button>

          {groups.slice(0, 15).map(({ name, count }) => (
            <button
              key={name}
              onClick={() => setSelectedGroup(name)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition cursor-pointer shrink-0 ${
                selectedGroup === name
                  ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30 font-semibold'
                  : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/40'
              }`}
            >
              {name} <span className="opacity-60 text-[10px]">({count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cabeçalho da Lista: Contagem de resultados */}
      <div className="px-3.5 py-2 flex items-center justify-between text-xs text-slate-400 bg-slate-950/40 border-b border-slate-800/40">
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          <span>
            Exibindo <strong className="text-slate-200">{formatCount(pagedChannels.length)}</strong> de{' '}
            <strong className="text-slate-200">{formatCount(filteredChannels.length)}</strong> canais
          </span>
        </span>
        {selectedGroup !== 'ALL' && (
          <span className="text-[11px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
            {selectedGroup}
          </span>
        )}
      </div>

      {/* Lista de Canais */}
      <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1.5 min-h-[300px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-slate-400">
            <div className="w-8 h-8 rounded-full border-2 border-sky-400/20 border-t-sky-400 animate-spin" />
            <span className="text-xs">Carregando lista de canais...</span>
          </div>
        ) : filteredChannels.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-52 text-center p-4">
            <Filter className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-300 mb-1">Nenhum canal encontrado</p>
            <p className="text-xs text-slate-500 max-w-xs mb-3">
              Não encontramos nenhum canal com o termo digitado ou na categoria selecionada.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedGroup('ALL');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-medium transition cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <>
            {pagedChannels.map((channel) => (
              <ChannelCard
                key={channel.id}
                channel={channel}
                isActive={selectedChannel?.id === channel.id}
                isFavorite={favoriteIds.has(channel.id)}
                onSelect={onSelectChannel}
                onToggleFavorite={onToggleFavorite}
              />
            ))}

            {hasMore && (
              <div className="pt-2 pb-1 text-center">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition border border-slate-700/60 cursor-pointer"
                >
                  Carregar mais canais (+{Math.min(PAGE_SIZE, filteredChannels.length - pagedChannels.length)})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
