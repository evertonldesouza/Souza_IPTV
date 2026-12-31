import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Star,
  ExternalLink,
  Copy,
  Check,
  Calendar,
} from 'lucide-react';
import type { Channel } from '../types';
import { VideoPlayer } from './VideoPlayer';
import { openInVlc, openInMxPlayer, copyToClipboard } from '../lib/externalPlayer';

interface LiveChannelsViewProps {
  channels: Channel[];
  selectedChannel: Channel | null;
  onSelectChannel: (channel: Channel) => void;
  favorites: { id: string }[];
  onToggleFavorite: (channel: Channel) => void;
  isLoading: boolean;
  onPreviousChannel: () => void;
  onNextChannel: () => void;
}

export const LiveChannelsView: React.FC<LiveChannelsViewProps> = ({
  channels,
  selectedChannel,
  onSelectChannel,
  favorites,
  onToggleFavorite,
  isLoading,
  onPreviousChannel,
  onNextChannel,
}) => {
  const [channelQuery, setChannelQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [copied, setCopied] = useState(false);

  // Categorias disponíveis
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const c of channels) {
      if (c.group) set.add(c.group);
    }
    return Array.from(set).sort();
  }, [channels]);

  // Filtra canais por busca e categoria
  const filteredChannels = useMemo(() => {
    const q = channelQuery.trim().toLowerCase();
    return channels.filter((ch) => {
      if (selectedCategory !== 'todos' && ch.group !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        ch.name.toLowerCase().includes(q) ||
        ch.group.toLowerCase().includes(q) ||
        (ch.country && ch.country.toLowerCase().includes(q))
      );
    });
  }, [channels, channelQuery, selectedCategory]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const isFavorite = selectedChannel ? favoriteIds.has(selectedChannel.id) : false;

  const handleCopy = async () => {
    if (!selectedChannel) return;
    try {
      await copyToClipboard(selectedChannel.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignora erro de clipboard
    }
  };

  const currentIndex = selectedChannel
    ? filteredChannels.findIndex((c) => c.id === selectedChannel.id)
    : -1;

  return (
    <div className="space-y-4 pb-12 animate-fade-in">
      {/* Breadcrumb (Exatamente como em image-3.png) */}
      <nav className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
        <span className="hover:text-slate-300">Home</span>
        <span>›</span>
        <span className="text-slate-300">Canais</span>
      </nav>

      {/* Grid Principal: Lista de Canais à Esquerda + Player e Programação à Direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Coluna Esquerda: Lista de Canais (Estilo image-3.png) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-[#0a0d14] border border-[#1a2233] rounded-2xl overflow-hidden flex flex-col h-[580px] lg:h-[720px] shadow-xl">
          {/* Caixa de Busca no Topo do Painel */}
          <div className="p-3 border-b border-[#1a2233]/80 space-y-2 bg-[#0e1320]">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={channelQuery}
                onChange={(e) => setChannelQuery(e.target.value)}
                placeholder="Pesquisar canal..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500/80 text-xs text-white placeholder:text-slate-500 outline-none transition"
              />
              {channelQuery && (
                <button
                  onClick={() => setChannelQuery('')}
                  className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Seletor de Categorias */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-xs">
              <button
                onClick={() => setSelectedCategory('todos')}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap text-[11px] font-semibold transition cursor-pointer ${
                  selectedCategory === 'todos'
                    ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/30'
                    : 'bg-[#121826] text-slate-400 hover:text-white'
                }`}
              >
                Todos ({channels.length})
              </button>
              {categories.slice(0, 10).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg whitespace-nowrap text-[11px] font-semibold transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/30'
                      : 'bg-[#121826] text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Lista Rolável de Canais */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-2">
                <div className="w-8 h-8 rounded-full border-2 border-rose-500/30 border-t-rose-500 animate-spin" />
                <span className="text-xs">Sintonizando canais...</span>
              </div>
            ) : filteredChannels.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Nenhum canal encontrado.
              </div>
            ) : (
              filteredChannels.map((channel) => {
                const isSelected = selectedChannel?.id === channel.id;
                const isFav = favoriteIds.has(channel.id);
                return (
                  <div
                    key={channel.id}
                    onClick={() => onSelectChannel(channel)}
                    className={`relative group flex items-center justify-between p-2.5 rounded-xl transition cursor-pointer select-none ${
                      isSelected
                        ? 'bg-rose-500/10 text-white border border-rose-500/30'
                        : 'hover:bg-[#121826] text-slate-300 border border-transparent'
                    }`}
                  >
                    {/* Indicador Ativo Lateral Vermelho (como em image-3.png!) */}
                    {isSelected && (
                      <div className="absolute right-0 top-2 bottom-2 w-1.5 rounded-l-full bg-rose-500 shadow-md shadow-rose-500/50" />
                    )}

                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                      {/* Badge HD Vermelho */}
                      <span className="text-[10px] font-black tracking-wider text-rose-500 font-mono px-1 rounded bg-rose-500/10 border border-rose-500/20 shrink-0">
                        {channel.resolution?.replace('p', '') || 'HD'}
                      </span>

                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold uppercase truncate tracking-tight ${
                            isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {channel.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {isSelected ? 'Transmitindo ao vivo...' : channel.group || 'Geral'}
                        </p>
                      </div>
                    </div>

                    {/* Botão de Favorito */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(channel);
                      }}
                      className={`p-1.5 rounded-lg transition shrink-0 cursor-pointer ${
                        isFav
                          ? 'text-amber-400'
                          : 'text-slate-600 hover:text-slate-300 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Coluna Direita: Player ao Vivo + Programação EPG (Estilo image-3.png) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <VideoPlayer
            channel={selectedChannel}
            onPreviousChannel={onPreviousChannel}
            onNextChannel={onNextChannel}
            hasPrevious={currentIndex > 0}
            hasNext={currentIndex >= 0 && currentIndex < filteredChannels.length - 1}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
          />

          {/* Seção Programação (Abaixo do player como na referência!) */}
          <div className="p-5 rounded-2xl bg-[#0a0d14] border border-[#1a2233] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1a2233] pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rose-500" />
                <h3 className="text-sm font-bold text-white tracking-tight">Programação & Sinal</h3>
              </div>

              {selectedChannel && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openInVlc(selectedChannel.url)}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/30 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Abrir no VLC
                  </button>

                  <button
                    onClick={() => openInMxPlayer(selectedChannel.url)}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-xs font-semibold flex items-center gap-1 transition cursor-pointer hidden sm:flex"
                  >
                    MX Player
                  </button>

                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-[#121826] hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                    title="Copiar link do stream"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {selectedChannel ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* O que está passando agora */}
                <div className="p-3.5 rounded-xl bg-[#0e1320] border border-[#1a2233] space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="font-bold uppercase text-rose-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                      Agora na TV
                    </span>
                    <span className="font-mono">Ao Vivo</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    {selectedChannel.name} — Transmissão Direta
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Sinal digital em tempo real disponibilizado pelo catálogo aberto iptv-org.
                  </p>
                </div>

                {/* Detalhes Técnicos do Canal */}
                <div className="p-3.5 rounded-xl bg-[#0e1320] border border-[#1a2233] space-y-2">
                  <span className="text-[11px] font-bold uppercase text-slate-400">
                    Detalhes do Stream
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                    <div>
                      <span className="text-slate-500 block">Categoria:</span>
                      <strong className="text-white">{selectedChannel.group}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">País de Origem:</span>
                      <strong className="text-white">{selectedChannel.country || 'Global'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Formato:</span>
                      <strong className="text-white font-mono uppercase">{selectedChannel.format}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Resolução:</span>
                      <strong className="text-white font-mono">{selectedChannel.resolution || 'Auto / HD'}</strong>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Selecione um canal na coluna à esquerda para ver a programação e iniciar a reprodução.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
