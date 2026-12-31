import React, { useState } from 'react';
import { Star, Trash2, Search } from 'lucide-react';
import type { Channel } from '../types';
import type { SavedChannel } from '../lib/storage';
import { ChannelCard } from './ChannelCard';

interface FavoritesTabProps {
  favorites: SavedChannel[];
  selectedChannel: Channel | null;
  onSelectChannel: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
  onClearAllFavorites: () => void;
}

export const FavoritesTab: React.FC<FavoritesTabProps> = ({
  favorites,
  selectedChannel,
  onSelectChannel,
  onToggleFavorite,
  onClearAllFavorites,
}) => {
  const [search, setSearch] = useState('');

  const filtered = favorites.filter((ch) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return ch.name.toLowerCase().includes(q) || ch.group.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Meus Canais Favoritos</h2>
            <p className="text-xs text-slate-400">
              {favorites.length} {favorites.length === 1 ? 'canal salvo' : 'canais salvos'} no seu dispositivo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {favorites.length > 0 && (
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar nos favoritos..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-amber-400 text-xs text-white outline-none"
              />
            </div>
          )}

          {favorites.length > 0 && (
            <button
              onClick={onClearAllFavorites}
              className="px-3 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 text-xs font-medium transition cursor-pointer flex items-center gap-1.5 shrink-0"
              title="Limpar todos os favoritos"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid de Favoritos */}
      {favorites.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/30 border border-slate-800/80 flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-3">
            <Star className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">Nenhum canal favorito ainda</h3>
          <p className="text-xs text-slate-400 max-w-sm mb-4 leading-relaxed">
            Clique no ícone de estrela de qualquer canal na aba <strong>Canais</strong> para adicioná-lo aos seus favoritos e acessá-lo rapidamente a qualquer momento.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center text-slate-400 text-xs">
          Nenhum favorito encontrado com o termo digitado.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {filtered.map((ch) => (
            <ChannelCard
              key={ch.id}
              channel={ch as Channel}
              isActive={selectedChannel?.id === ch.id}
              isFavorite={true}
              onSelect={onSelectChannel}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};
