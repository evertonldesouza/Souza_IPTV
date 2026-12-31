import React, { useState } from 'react';
import { Tv, Star, ShieldAlert, Clock } from 'lucide-react';
import type { Channel } from '../types';

interface ChannelCardProps {
  channel: Channel;
  isActive: boolean;
  isFavorite: boolean;
  onSelect: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
}

export const ChannelCard: React.FC<ChannelCardProps> = ({
  channel,
  isActive,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div
      onClick={() => onSelect(channel)}
      className={`group relative flex items-center gap-3 p-2.5 sm:p-3 rounded-xl transition-all cursor-pointer border text-left ${
        isActive
          ? 'bg-sky-500/15 border-sky-500/50 shadow-lg shadow-sky-500/10'
          : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800/80 hover:border-slate-700/80'
      }`}
    >
      {/* Logo com fallback elegante */}
      <div className="relative w-11 h-11 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
        {channel.logo && !logoFailed ? (
          <img
            src={channel.logo}
            alt=""
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="w-full h-full object-contain p-1"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-500 group-hover:text-sky-400 transition">
            <Tv className="w-5 h-5" />
          </div>
        )}

        {isActive && (
          <div className="absolute bottom-0 inset-x-0 h-0.5 bg-sky-400" />
        )}
      </div>

      {/* Info do Canal */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-xs sm:text-sm font-semibold truncate ${
              isActive ? 'text-sky-300 font-bold' : 'text-slate-200 group-hover:text-white'
            }`}
          >
            {channel.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400">
          <span className="truncate max-w-[130px] px-1.5 py-0.2 rounded bg-slate-800/70 border border-slate-700/40 text-slate-300">
            {channel.group}
          </span>

          {channel.resolution && (
            <span className="font-mono text-[10px] px-1 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
              {channel.resolution}
            </span>
          )}

          {channel.country && (
            <span className="text-[10px] font-mono px-1 rounded bg-slate-800 text-slate-400 uppercase">
              {channel.country}
            </span>
          )}

          {channel.geoBlocked && (
            <span title="Pode ter bloqueio geográfico" className="text-amber-400">
              <ShieldAlert className="w-3 h-3" />
            </span>
          )}

          {channel.not247 && (
            <span title="Transmissão intermitente (não 24/7)" className="text-slate-400">
              <Clock className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>

      {/* Botão de Favorito */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(channel);
        }}
        className={`p-2 rounded-lg transition shrink-0 cursor-pointer ${
          isFavorite
            ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20'
            : 'text-slate-500 hover:text-slate-300 opacity-60 hover:opacity-100 hover:bg-slate-800'
        }`}
        title={isFavorite ? 'Remover dos favoritos' : 'Favoritar canal'}
      >
        <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
      </button>
    </div>
  );
};
