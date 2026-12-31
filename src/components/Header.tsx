import React from 'react';
import {
  Tv,
  Star,
  Radio,
  RefreshCw,
  Info,
} from 'lucide-react';
import type { TabId } from '../types';

interface HeaderProps {
  currentSourceName: string;
  channelCount: number;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  favoritesCount: number;
  recentsCount?: number;
  onOpenSourceModal: () => void;
  onRefreshSource: () => void;
  isRefreshing: boolean;
  onOpenInfoModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSourceName,
  channelCount,
  activeTab,
  onTabChange,
  favoritesCount,
  onOpenSourceModal,
  onRefreshSource,
  isRefreshing,
  onOpenInfoModal,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/25">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white leading-none">
                Souza<span className="text-sky-400">IPTV</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                PC & Android
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Player multiplataforma com catálogo aberto iptv-org
            </p>
          </div>
        </div>

        {/* Seletor Rápido de Playlist Atual */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-xl p-1 text-xs">
          <button
            onClick={onOpenSourceModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-slate-800 text-slate-200 transition cursor-pointer max-w-[140px] sm:max-w-[220px]"
            title="Trocar fonte ou playlist"
          >
            <Radio className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-semibold truncate text-xs">{currentSourceName}</span>
            <span className="text-[10px] text-slate-400 opacity-80 shrink-0">
              ({channelCount})
            </span>
          </button>

          <button
            onClick={onRefreshSource}
            disabled={isRefreshing}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer ${
              isRefreshing ? 'animate-spin text-sky-400' : ''
            }`}
            title="Recarregar playlist"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ações / Ajuda */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={onOpenInfoModal}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer border border-transparent hover:border-slate-700"
            title="Como rodar no PC e Android"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs de Navegação */}
      <div className="border-t border-slate-800/50 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-1 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            onClick={() => onTabChange('channels')}
            className={`py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'channels'
                ? 'border-sky-400 text-sky-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>Canais</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
              {channelCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('favorites')}
            className={`py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'favorites'
                ? 'border-sky-400 text-sky-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star className={`w-4 h-4 ${favoritesCount > 0 ? 'text-amber-400 fill-amber-400' : ''}`} />
            <span>Favoritos</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
              {favoritesCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('sources')}
            className={`py-2.5 px-3.5 border-b-2 flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'sources'
                ? 'border-sky-400 text-sky-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Playlists / Fontes</span>
          </button>
        </div>
      </div>
    </header>
  );
};
