import React from 'react';
import { X } from 'lucide-react';
import type { MediaItem, Channel } from '../types';
import { VideoPlayer } from './VideoPlayer';

interface MediaModalProps {
  item: MediaItem | null;
  onClose: () => void;
}

export const MediaModal: React.FC<MediaModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  // Converte MediaItem em formato Channel para o VideoPlayer reproduzir sem duplicação de lógica
  const asChannel: Channel = {
    id: item.id,
    name: item.title,
    url: item.streamUrl,
    group: item.category,
    logo: item.poster,
    geoBlocked: false,
    not247: false,
    format: item.streamUrl.includes('.m3u8') ? 'hls' : 'video',
    sourceId: 'catalog',
    resolution: '1080p',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl bg-[#0a0d14] border border-[#1a2233] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Header com Botão Fechar */}
        <div className="p-3.5 sm:p-4 border-b border-[#1a2233] flex items-center justify-between bg-[#0e1320]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/20 text-rose-400 border border-rose-500/30">
              {item.type}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {item.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="p-3 sm:p-4 bg-black">
          <VideoPlayer channel={asChannel} />
        </div>

        {/* Detalhes e Sinopse */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3 bg-[#0a0d14]">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="font-bold text-white font-mono">{item.year}</span>
            <span>•</span>
            <span className="text-rose-400 font-semibold">{item.category}</span>
            {item.duration && (
              <>
                <span>•</span>
                <span>{item.duration}</span>
              </>
            )}
            {item.rating && (
              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-bold text-[10px]">
                {item.rating}
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {item.description}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-2">
            {item.genre.map((g) => (
              <span
                key={g}
                className="px-2 py-0.5 rounded-full bg-[#121826] border border-[#1f293d] text-[11px] text-slate-300 font-medium"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
