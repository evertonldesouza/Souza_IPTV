import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Channel, CustomSource, PlaylistPreset, TabId } from './types';
import { storage, type SavedChannel, addRecent, toSavedChannel } from './lib/storage';
import { fetchPlaylist, parseM3U } from './lib/m3u';
import { DEMO_PRESET, findPreset, DEMO_SOURCE_ID } from './lib/playlists';
import { Header } from './components/Header';
import { VideoPlayer } from './components/VideoPlayer';
import { ChannelList } from './components/ChannelList';
import { FavoritesTab } from './components/FavoritesTab';
import { SourcesTab } from './components/SourcesTab';
import { SourceModal } from './components/SourceModal';
import { InfoModal } from './components/InfoModal';
import { AlertCircle, Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  // Estado de fontes e canais
  const [selectedSourceId, setSelectedSourceId] = useState<string>(() => storage.getSelectedSource());
  const [currentSourceName, setCurrentSourceName] = useState<string>('Brasil');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isLoadingChannels, setIsLoadingChannels] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Favoritos e Recentes
  const [favorites, setFavorites] = useState<SavedChannel[]>(() => storage.getFavorites());
  const [recents, setRecents] = useState<SavedChannel[]>(() => storage.getRecents());
  const [customSources, setCustomSources] = useState<CustomSource[]>(() => storage.getCustomSources());

  // Navegação e Modais
  const [activeTab, setActiveTab] = useState<TabId>('channels');
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((curr) => (curr === msg ? null : curr)), 3000);
  }, []);

  // Salva favoritos e fontes no storage
  useEffect(() => {
    storage.setFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    storage.setRecents(recents);
  }, [recents]);

  useEffect(() => {
    storage.setCustomSources(customSources);
  }, [customSources]);

  // Carrega playlist (por preset, custom ou demo)
  const loadSourceById = useCallback(
    async (sourceId: string, customList?: CustomSource[]) => {
      setIsLoadingChannels(true);
      setLoadError(null);

      // 1. Tenta recuperar do cache para exibição instantânea
      const cached = storage.getCache(sourceId);
      if (cached && cached.channels.length > 0) {
        setChannels(cached.channels);
        setCurrentSourceName(cached.sourceName);
        if (!selectedChannel) {
          setSelectedChannel(cached.channels[0]);
        }
        setIsLoadingChannels(false);
        return;
      }

      // 2. Determina URL e nome da fonte
      const listToCheck = customList || customSources;
      const custom = listToCheck.find((c) => c.id === sourceId);
      const preset = findPreset(sourceId) || (sourceId === 'brasil' ? findPreset('brasil') : null);

      let url = './demo.m3u';
      let name = DEMO_PRESET.name;

      if (custom) {
        url = custom.url;
        name = custom.name;
      } else if (preset) {
        url = preset.url;
        name = preset.name;
      }

      setCurrentSourceName(name);

      try {
        const loaded = await fetchPlaylist(url, sourceId);
        setChannels(loaded);
        storage.setCache({
          sourceId,
          sourceName: name,
          channels: loaded,
          fetchedAt: Date.now(),
        });
        storage.setSelectedSource(sourceId);
        setSelectedSourceId(sourceId);

        // Seleciona o primeiro canal se ainda não houver nenhum ou se for de outra lista
        setSelectedChannel((prev) => {
          if (!prev || !loaded.some((c) => c.id === prev.id)) {
            return loaded[0] || null;
          }
          return prev;
        });
      } catch (err: any) {
        // Fallback resiliente: se falhar o download externo (ex: limite de rede), carrega o demo local
        if (sourceId !== DEMO_SOURCE_ID) {
          try {
            const demoChannels = await fetchPlaylist('./demo.m3u', DEMO_SOURCE_ID);
            setChannels(demoChannels);
            setCurrentSourceName(`${name} (Modo de Teste)`);
            setSelectedChannel(demoChannels[0] || null);
            setLoadError(
              `Não foi possível carregar a lista remota (${err.message || 'Erro de conexão'}). Carregamos canais de demonstração para você testar imediatamente!`,
            );
          } catch {
            setLoadError(err.message || 'Falha ao carregar playlist.');
          }
        } else {
          setLoadError(err.message || 'Falha ao carregar playlist.');
        }
      } finally {
        setIsLoadingChannels(false);
      }
    },
    [customSources, selectedChannel],
  );

  // Carrega fonte inicial na montagem
  useEffect(() => {
    loadSourceById(selectedSourceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seleção de Canal & Histórico
  const handleSelectChannel = useCallback(
    (channel: Channel) => {
      setSelectedChannel(channel);
      setRecents((prev) => addRecent(prev, channel));
      // Se estiver em telas menores, rola suavemente para o topo do player
      if (window.innerWidth < 1024) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  // Favoritos Toggle
  const handleToggleFavorite = useCallback(
    (channel: Channel) => {
      setFavorites((prev) => {
        const exists = prev.some((f) => f.id === channel.id);
        if (exists) {
          showToast(`"${channel.name}" removido dos favoritos.`);
          return prev.filter((f) => f.id !== channel.id);
        } else {
          showToast(`"${channel.name}" adicionado aos favoritos! ★`);
          return [toSavedChannel(channel), ...prev];
        }
      });
    },
    [showToast],
  );

  // Troca de Preset
  const handleSelectPreset = useCallback(
    (preset: PlaylistPreset) => {
      setSelectedSourceId(preset.id);
      loadSourceById(preset.id);
      setActiveTab('channels');
      showToast(`Playlist "${preset.name}" carregada.`);
    },
    [loadSourceById, showToast],
  );

  // Troca para Fonte Customizada
  const handleSelectCustomSource = useCallback(
    (source: CustomSource) => {
      setSelectedSourceId(source.id);
      loadSourceById(source.id);
      setActiveTab('channels');
      showToast(`Playlist "${source.name}" carregada.`);
    },
    [loadSourceById, showToast],
  );

  // Adicionar Fonte Customizada
  const handleAddCustomSource = useCallback(
    (source: CustomSource) => {
      const updated = [source, ...customSources];
      setCustomSources(updated);
      setSelectedSourceId(source.id);
      loadSourceById(source.id, updated);
      setActiveTab('channels');
      showToast(`Playlist "${source.name}" adicionada.`);
    },
    [customSources, loadSourceById, showToast],
  );

  // Excluir Fonte Customizada
  const handleDeleteCustomSource = useCallback(
    (id: string) => {
      setCustomSources((prev) => prev.filter((s) => s.id !== id));
      if (selectedSourceId === id) {
        setSelectedSourceId('brasil');
        loadSourceById('brasil');
      }
      showToast('Playlist removida.');
    },
    [selectedSourceId, loadSourceById, showToast],
  );

  // Carregar Arquivo M3U local (computador ou celular)
  const handleLoadLocalM3u = useCallback(
    async (file: File) => {
      setIsLoadingChannels(true);
      setLoadError(null);
      try {
        const text = await file.text();
        const parsed = parseM3U(text, `file-${file.name}`);
        if (parsed.length === 0) {
          throw new Error('O arquivo selecionado não contém canais M3U válidos.');
        }
        setChannels(parsed);
        const displayName = file.name.replace(/\.(m3u|m3u8|txt)$/i, '');
        setCurrentSourceName(displayName);
        setSelectedSourceId(`file-${file.name}`);
        setSelectedChannel(parsed[0] || null);
        setActiveTab('channels');
        showToast(`Arquivo "${file.name}" carregado com ${parsed.length} canais!`);
      } catch (err: any) {
        setLoadError(err.message || 'Erro ao ler arquivo M3U.');
      } finally {
        setIsLoadingChannels(false);
      }
    },
    [showToast],
  );

  // Navegação Canal Anterior / Próximo
  const currentIndex = useMemo(() => {
    if (!selectedChannel) return -1;
    return channels.findIndex((c) => c.id === selectedChannel.id);
  }, [channels, selectedChannel]);

  const handlePreviousChannel = useCallback(() => {
    if (currentIndex > 0) {
      handleSelectChannel(channels[currentIndex - 1]);
    }
  }, [channels, currentIndex, handleSelectChannel]);

  const handleNextChannel = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < channels.length - 1) {
      handleSelectChannel(channels[currentIndex + 1]);
    }
  }, [channels, currentIndex, handleSelectChannel]);

  const isCurrentFavorite = useMemo(() => {
    return !!selectedChannel && favorites.some((f) => f.id === selectedChannel.id);
  }, [favorites, selectedChannel]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 border border-sky-500/40 text-sky-300 text-xs font-semibold shadow-2xl backdrop-blur-md animate-fade-in flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        currentSourceName={currentSourceName}
        channelCount={channels.length}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        favoritesCount={favorites.length}
        recentsCount={recents.length}
        onOpenSourceModal={() => setIsSourceModalOpen(true)}
        onRefreshSource={() => loadSourceById(selectedSourceId)}
        isRefreshing={isLoadingChannels}
        onOpenInfoModal={() => setIsInfoModalOpen(true)}
      />

      {/* Banner de Aviso/Erro caso a lista falhe */}
      {loadError && (
        <div className="bg-amber-950/40 border-b border-amber-500/30 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{loadError}</span>
            </div>
            <button
              onClick={() => loadSourceById(selectedSourceId)}
              className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold cursor-pointer shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4">
        {activeTab === 'channels' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Player de Vídeo (Lado Esquerdo no PC / No Topo no Mobile) */}
            <section className="lg:col-span-7 xl:col-span-8 lg:sticky lg:top-24 space-y-3">
              <VideoPlayer
                channel={selectedChannel}
                onPreviousChannel={handlePreviousChannel}
                onNextChannel={handleNextChannel}
                hasPrevious={currentIndex > 0}
                hasNext={currentIndex >= 0 && currentIndex < channels.length - 1}
                isFavorite={isCurrentFavorite}
                onToggleFavorite={handleToggleFavorite}
              />

              {/* Informações rápidas abaixo do player no PC */}
              <div className="hidden sm:flex items-center justify-between text-xs text-slate-400 px-2">
                <span>
                  Tocando via HLS Player com suporte a codecs modernos e atalhos de teclado.
                </span>
                <button
                  onClick={() => setIsInfoModalOpen(true)}
                  className="text-sky-400 hover:underline cursor-pointer"
                >
                  Ajuda & Atalhos
                </button>
              </div>
            </section>

            {/* Lista de Canais (Lado Direito no PC / Abaixo no Mobile) */}
            <section className="lg:col-span-5 xl:col-span-4 h-[650px] lg:h-[calc(100vh-140px)]">
              <ChannelList
                channels={channels}
                selectedChannel={selectedChannel}
                favorites={favorites}
                onSelectChannel={handleSelectChannel}
                onToggleFavorite={handleToggleFavorite}
                isLoading={isLoadingChannels}
              />
            </section>
          </div>
        )}

        {activeTab === 'favorites' && (
          <FavoritesTab
            favorites={favorites}
            selectedChannel={selectedChannel}
            onSelectChannel={(ch) => {
              handleSelectChannel(ch);
              setActiveTab('channels');
            }}
            onToggleFavorite={handleToggleFavorite}
            onClearAllFavorites={() => {
              if (confirm('Tem certeza que deseja limpar todos os favoritos?')) {
                setFavorites([]);
                showToast('Favoritos limpos.');
              }
            }}
          />
        )}

        {activeTab === 'sources' && (
          <SourcesTab
            selectedSourceId={selectedSourceId}
            onSelectPreset={handleSelectPreset}
            customSources={customSources}
            onSelectCustomSource={handleSelectCustomSource}
            onAddCustomSource={handleAddCustomSource}
            onDeleteCustomSource={handleDeleteCustomSource}
            onLoadLocalM3u={handleLoadLocalM3u}
            onRefresh={() => loadSourceById(selectedSourceId)}
            isRefreshing={isLoadingChannels}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>Souza IPTV</strong> — Desenvolvido para PC (Web & Desktop) e Android (PWA & APK).
          </span>
          <span>
            Listas abertas sincronizadas com o{' '}
            <a
              href="https://github.com/iptv-org/iptv"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 hover:underline"
            >
              iptv-org/iptv
            </a>
          </span>
        </div>
      </footer>

      {/* Modal de Seleção de Fontes */}
      <SourceModal
        isOpen={isSourceModalOpen}
        onClose={() => setIsSourceModalOpen(false)}
        selectedSourceId={selectedSourceId}
        onSelectPreset={handleSelectPreset}
        customSources={customSources}
        onSelectCustomSource={handleSelectCustomSource}
        onAddCustomSource={handleAddCustomSource}
        onDeleteCustomSource={handleDeleteCustomSource}
        onLoadLocalM3u={handleLoadLocalM3u}
      />

      {/* Modal de Informações */}
      <InfoModal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} />
    </div>
  );
};
