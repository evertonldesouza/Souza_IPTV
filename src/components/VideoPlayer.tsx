import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  PictureInPicture2,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Tv,
} from 'lucide-react';
import type { Channel } from '../types';
import { isInsecureStream } from '../lib/m3u';
import { openInVlc, openInMxPlayer, copyToClipboard } from '../lib/externalPlayer';

interface VideoPlayerProps {
  channel: Channel | null;
  onPreviousChannel?: () => void;
  onNextChannel?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (channel: Channel) => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
}

interface QualityLevel {
  index: number;
  height: number;
  bitrate: number;
  label: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  channel,
  onPreviousChannel,
  onNextChannel,
  isFavorite,
  onToggleFavorite,
  hasPrevious = false,
  hasNext = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [aspectFill, setAspectFill] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [qualities, setQualities] = useState<QualityLevel[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Auto-hide controls
  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isPlaying && !errorMessage) {
      hideTimerRef.current = window.setTimeout(() => {
        setShowControls(false);
        setShowQualityMenu(false);
      }, 3500);
    }
  }, [isPlaying, errorMessage]);

  // Carrega e inicializa o stream sempre que o canal ou retryCount mudar
  useEffect(() => {
    if (!channel) {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      setIsPlaying(false);
      setErrorMessage(null);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    setErrorMessage(null);
    setErrorDetails(null);
    setIsBuffering(true);
    setQualities([]);
    setCurrentQuality(-1);

    // Destrói instância HLS anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const streamUrl = channel.url;
    const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const isHttpStream = streamUrl.startsWith('http://');

    if (isHttpsPage && isHttpStream) {
      // Mixed Content aviso proativo
      setErrorMessage('Transmissão HTTP bloqueada por segurança do navegador');
      setErrorDetails(
        'Esta página está rodando em HTTPS e o navegador bloqueia conexões HTTP não seguras (Mixed Content). No app Android (APK) e no aplicativo Desktop (PC/Electron), esse stream toca normalmente sem bloqueios!',
      );
      setIsBuffering(false);
      return;
    }

    // Estratégia 1: Hls.js
    if (Hls.isSupported() && (channel.format === 'hls' || streamUrl.includes('.m3u8') || channel.format === 'other')) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        manifestLoadingTimeOut: 12000,
        manifestLoadingMaxRetry: 2,
        levelLoadingTimeOut: 12000,
        fragLoadingTimeOut: 15000,
        xhrSetup: (xhr) => {
          // Se houver referrer configurado na playlist (#EXTVLCOPT)
          // Nota: navegadores limitam headers proibidos, mas Electron/Capacitor respeitam
          try {
            if (channel.referrer) {
              xhr.setRequestHeader('X-Referrer', channel.referrer);
            }
          } catch {
            // Ignora se o navegador restringir
          }
        },
      });

      hlsRef.current = hls;
      hls.attachMedia(video);

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls.loadSource(streamUrl);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setIsBuffering(false);
        const parsedLevels: QualityLevel[] = data.levels.map((lvl, index) => ({
          index,
          height: lvl.height || 0,
          bitrate: lvl.bitrate || 0,
          label: lvl.height ? `${lvl.height}p` : `Qualidade ${index + 1}`,
        }));
        setQualities(parsedLevels);

        video.play().then(
          () => setIsPlaying(true),
          () => {
            // Autoplay bloqueado pelo navegador requer interação do usuário
            setIsPlaying(false);
          },
        );
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentQuality(data.level);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setErrorMessage('Falha de conexão com a emissora');
              setErrorDetails(
                `Não foi possível carregar o sinal do canal (${data.details}). O servidor da emissora pode estar offline temporariamente, bloqueando conexões externas (CORS) ou exigindo geolocalização.`,
              );
              hls.destroy();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              // Tenta recuperar erro de mídia automaticamente
              hls.recoverMediaError();
              break;
            default:
              setErrorMessage('Erro de reprodução');
              setErrorDetails(`Falha técnica do player HLS: ${data.details}`);
              hls.destroy();
              break;
          }
          setIsBuffering(false);
          setIsPlaying(false);
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Estratégia 2: Suporte HLS Nativo (Safari / WebViews Android)
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        setIsBuffering(false);
        video.play().then(
          () => setIsPlaying(true),
          () => setIsPlaying(false),
        );
      });
      video.addEventListener('error', () => {
        setIsBuffering(false);
        setIsPlaying(false);
        setErrorMessage('Não foi possível reproduzir este canal');
        setErrorDetails('O fluxo retornou erro ou não é compatível com o navegador atual.');
      });
    } else {
      // Estratégia 3: Arquivo direto de vídeo (mp4/webm)
      video.src = streamUrl;
      video.addEventListener('loadeddata', () => {
        setIsBuffering(false);
        video.play().then(
          () => setIsPlaying(true),
          () => setIsPlaying(false),
        );
      });
      video.addEventListener('error', () => {
        setIsBuffering(false);
        setIsPlaying(false);
        setErrorMessage('Fluxo de vídeo indisponível');
        setErrorDetails('O navegador não conseguiu abrir o arquivo de vídeo fornecido pela emissora.');
      });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [channel, retryCount]);

  // Volume & Mute sincronizados
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Sincroniza estado de Fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Atalhos de teclado no PC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Não intercepta se o usuário estiver digitando em input/textarea
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsMuted((prev) => !prev);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setVolume((v) => Math.min(1, Number((v + 0.05).toFixed(2))));
        setIsMuted(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setVolume((v) => Math.max(0, Number((v - 0.05).toFixed(2))));
      } else if (e.key === 'p' && document.pictureInPictureEnabled) {
        e.preventDefault();
        togglePiP();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isFullscreen]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(
        () => setIsPlaying(true),
        () => {},
      );
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      try {
        await container.requestFullscreen();
      } catch {
        // Fallback em dispositivos móveis
        const video = videoRef.current as any;
        if (video?.webkitEnterFullscreen) video.webkitEnterFullscreen();
      }
    } else {
      await document.exitFullscreen();
    }
  };

  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignora erro PiP se não permitido
    }
  };

  const handleCopyLink = async () => {
    if (!channel) return;
    try {
      await copyToClipboard(channel.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Falha ao copiar
    }
  };

  const handleSelectQuality = (index: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = index;
    setCurrentQuality(index);
    setShowQualityMenu(false);
  };

  if (!channel) {
    return (
      <div className="relative aspect-video w-full rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex flex-col items-center justify-center p-6 text-center border border-slate-800/80 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(14,165,233,0.12),transparent_70%)]" />
        <div className="relative z-10 flex flex-col items-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-4 shadow-lg shadow-sky-500/10">
            <Tv className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Nenhum canal selecionado</h2>
          <p className="text-sm text-slate-400 leading-relaxed mb-4">
            Escolha um canal na lista ao lado ou selecione outra fonte de playlist no menu superior para começar a assistir.
          </p>
          <div className="flex flex-wrap gap-2 justify-center text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/50">Atalhos: Espaço (Play/Pausa)</span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/50">F (Tela cheia)</span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/50">M (Mudo)</span>
          </div>
        </div>
      </div>
    );
  }

  const isInsecure = isInsecureStream(channel.url);

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHideTimer}
      onClick={resetHideTimer}
      onTouchStart={resetHideTimer}
      className="group relative aspect-video w-full rounded-2xl bg-black overflow-hidden border border-slate-800/80 shadow-2xl select-none"
    >
      {/* Elemento de vídeo */}
      <video
        ref={videoRef}
        playsInline
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => {
          setIsBuffering(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        className={`w-full h-full ${aspectFill ? 'object-cover' : 'object-contain'} bg-black`}
      />

      {/* Buffering Spinner */}
      {isBuffering && !errorMessage && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none backdrop-blur-xs">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-3 border-sky-400/20 border-t-sky-400 animate-spin" />
            <span className="text-xs font-medium text-slate-300 tracking-wider uppercase">Sintonizando...</span>
          </div>
        </div>
      )}

      {/* Overlay de Erro Actionável */}
      {errorMessage && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-3 shadow-lg shadow-rose-500/10">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">{errorMessage}</h3>
          <p className="text-xs text-slate-400 max-w-lg mb-4 leading-relaxed">
            {errorDetails || 'A transmissão pode estar temporariamente fora do ar ou com restrição de acesso.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 max-w-md">
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Tentar novamente
            </button>

            <button
              onClick={() => openInVlc(channel.url)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/30 text-xs font-semibold transition cursor-pointer"
              title="Abre o stream no aplicativo VLC (Android / PC)"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Abrir no VLC
            </button>

            <button
              onClick={() => openInMxPlayer(channel.url)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition cursor-pointer"
              title="Abre no MX Player no Android"
            >
              <Tv className="w-3.5 h-3.5" />
              Abrir no MX Player
            </button>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado!' : 'Copiar URL do canal'}
            </button>
          </div>
        </div>
      )}

      {/* Top Bar (Nome do canal, Badges, Botão Favorito, Fechar) */}
      <div
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between gap-3 transition-opacity duration-300 z-20 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {channel.logo ? (
            <img
              src={channel.logo}
              alt=""
              onError={(e) => {
                // Remove imagem quebrada
                (e.target as HTMLElement).style.display = 'none';
              }}
              className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700/60 object-contain p-1 shrink-0 shadow"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0 font-bold text-xs">
              {channel.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white truncate tracking-tight">{channel.name}</h2>
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                AO VIVO
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300/80 truncate mt-0.5">
              <span>{channel.group}</span>
              {channel.country && <span className="text-[10px] uppercase font-mono px-1 rounded bg-slate-800 text-slate-300">{channel.country}</span>}
              {channel.resolution && (
                <span className="text-[10px] font-mono px-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  {channel.resolution}
                </span>
              )}
              {isInsecure && (
                <span
                  title="Este canal transmite em HTTP não criptografado"
                  className="text-[10px] px-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30"
                >
                  HTTP
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(channel)}
              title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              className={`p-2 rounded-xl transition cursor-pointer backdrop-blur-md ${
                isFavorite
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 border border-white/10'
              }`}
            >
              <span className="text-base leading-none">{isFavorite ? '★' : '☆'}</span>
            </button>
          )}

          <button
            onClick={handleCopyLink}
            title="Copiar URL do stream"
            className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 border border-white/10 transition cursor-pointer backdrop-blur-md"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center Big Play Button (quando pausado) */}
      {!isPlaying && !errorMessage && !isBuffering && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 m-auto w-18 h-18 rounded-2xl bg-sky-500/90 hover:bg-sky-400 text-white flex items-center justify-center shadow-2xl shadow-sky-500/40 transition transform active:scale-95 cursor-pointer z-10"
        >
          <Play className="w-9 h-9 fill-white ml-1" />
        </button>
      )}

      {/* Bottom Controls Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 z-20 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Lado Esquerdo: Play/Pause, Canais Anterior/Próximo, Volume */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={togglePlay}
              className="p-2 sm:p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer active:scale-95"
              title={isPlaying ? 'Pausar (Espaço)' : 'Reproduzir (Espaço)'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
            </button>

            {hasPrevious && onPreviousChannel && (
              <button
                onClick={onPreviousChannel}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 transition cursor-pointer"
                title="Canal anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {hasNext && onNextChannel && (
              <button
                onClick={onNextChannel}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 transition cursor-pointer"
                title="Próximo canal"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 transition cursor-pointer"
              title="Recarregar sinal"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Controle de Volume */}
            <div className="flex items-center gap-1.5 ml-1 group/vol">
              <button
                onClick={() => setIsMuted((m) => !m)}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-200 transition cursor-pointer"
                title={isMuted ? 'Ativar som (M)' : 'Mudo (M)'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number.parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="w-16 sm:w-24 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400"
                title="Ajustar volume"
              />
            </div>
          </div>

          {/* Lado Direito: Qualidade, Proporção, PiP, Fullscreen, VLC */}
          <div className="flex items-center gap-1 sm:gap-1.5 relative">
            {/* Menu de Qualidade (se o HLS fornecer múltiplas opções) */}
            {qualities.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowQualityMenu((v) => !v)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                  title="Resolução do vídeo"
                >
                  <Sliders className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {currentQuality === -1 ? 'Auto' : qualities[currentQuality]?.label || 'Auto'}
                  </span>
                </button>

                {showQualityMenu && (
                  <div className="absolute bottom-12 right-0 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 min-w-[130px] z-40 backdrop-blur-lg">
                    <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Resolução
                    </div>
                    <button
                      onClick={() => handleSelectQuality(-1)}
                      className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between hover:bg-white/10 ${
                        currentQuality === -1 ? 'text-sky-400 font-bold' : 'text-slate-300'
                      }`}
                    >
                      <span>Automática</span>
                      {currentQuality === -1 && <Check className="w-3.5 h-3.5" />}
                    </button>
                    {qualities.map((q) => (
                      <button
                        key={q.index}
                        onClick={() => handleSelectQuality(q.index)}
                        className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between hover:bg-white/10 ${
                          currentQuality === q.index ? 'text-sky-400 font-bold' : 'text-slate-300'
                        }`}
                      >
                        <span>{q.label}</span>
                        {currentQuality === q.index && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Alternar Proporção da Tela (Ajustar / Preencher) */}
            <button
              onClick={() => setAspectFill((v) => !v)}
              className={`p-2 rounded-xl transition cursor-pointer text-xs font-semibold ${
                aspectFill ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40' : 'hover:bg-white/10 text-slate-300'
              }`}
              title={aspectFill ? 'Modo original (ajustar)' : 'Preencher tela (cortar bordas)'}
            >
              {aspectFill ? '16:9' : 'Preencher'}
            </button>

            {/* Picture-in-Picture */}
            {typeof document !== 'undefined' && 'pictureInPictureEnabled' in document && (
              <button
                onClick={togglePiP}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-200 transition cursor-pointer hidden sm:block"
                title="Picture-in-Picture (P)"
              >
                <PictureInPicture2 className="w-4 h-4" />
              </button>
            )}

            {/* Abrir em player externo (VLC) */}
            <button
              onClick={() => openInVlc(channel.url)}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-200 transition cursor-pointer"
              title="Abrir no app VLC"
            >
              <ExternalLink className="w-4 h-4" />
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-2 sm:p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              title={isFullscreen ? 'Sair da tela cheia (F)' : 'Tela cheia (F)'}
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
