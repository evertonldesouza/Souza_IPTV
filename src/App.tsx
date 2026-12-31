import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Channel, CustomSource, MediaItem, NavSection, PlaylistPreset } from './types';
import { storage, type SavedChannel, addRecent, toSavedChannel } from './lib/storage';
import { fetchPlaylist, parseM3U } from './lib/m3u';
import { DEMO_PRESET, findPreset, DEMO_SOURCE_ID } from './lib/playlists';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { LiveChannelsView } from './components/LiveChannelsView';
import { CollectionsView } from './components/CollectionsView';
import { FavoritesTab } from './components/FavoritesTab';
import { SourcesTab } from './components/SourcesTab';
import { SourceModal } from './components/SourceModal';
import { InfoModal } from './components/InfoModal';
import { MediaModal } from './components/MediaModal';
import { AlertCircle, Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  // Navegação principal
  const [currentSection, setCurrentSection] = useState<NavSection>('home');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fontes & Canais
  const [selectedSourceId, setSelectedSourceId] = useState<string>(() => storage.getSelectedSource());
  const [currentSourceName, setCurrentSourceName] = useState<string>('Brasil');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isLoadingChannels, setIsLoadingChannels] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Favoritos, Histórico e Fontes Salvas
  const [favorites, setFavorites] = useState<SavedChannel[]>(() => storage.getFavorites());
  const [recents, setRecents] = useState<SavedChannel[]>(() => storage.getRecents());
  const [customSources, setCustomSources] = useState<CustomSource[]>(() => storage.getCustomSources());

  // Modais
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [playingMedia, setPlayingMedia] = useState<MediaItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((curr) => (curr === msg ? null : curr)), 3000);
  }, []);

  // Persistência
  useEffect(() => {
    storage.setFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    storage.setRecents(recents);
  }, [recents]);

  useEffect(() => {
    storage.setCustomSources(customSources);
  }, [customSources]);

  // Carrega playlist
  const loadSourceById = useCallback(
    async (sourceId: string, customList?: CustomSource[]) => {
      setIsLoadingChannels(true);
      setLoadError(null);

      // Cache imediato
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

        setSelectedChannel((prev) => {
          if (!prev || !loaded.some((c) => c.id === prev.id)) {
            return loaded[0] || null;
          }
          return prev;
        });
      } catch (err: any) {
        if (sourceId !== DEMO_SOURCE_ID) {
          try {
            const demoChannels = await fetchPlaylist('./demo.m3u', DEMO_SOURCE_ID);
            setChannels(demoChannels);
            setCurrentSourceName(`${name} (Modo de Demonstração)`);
            setSelectedChannel(demoChannels[0] || null);
            setLoadError(
              `Não foi possível baixar a lista externa (${err.message || 'Erro de conexão'}). Canais de demonstração carregados com sucesso!`,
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

  useEffect(() => {
    loadSourceById(selectedSourceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seleciona e toca um canal de TV Ao Vivo
  const handleSelectChannel = useCallback(
    (channel: Channel) => {
      setSelectedChannel(channel);
      setRecents((prev) => addRecent(prev, channel));
      setCurrentSection('canais');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  // Favoritar / Desfavoritar Canal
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

  // Remover item individual do histórico
  const handleRemoveRecent = useCallback((id: string) => {
    setRecents((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Seleção de Preset do iptv-org
  const handleSelectPreset = useCallback(
    (preset: PlaylistPreset) => {
      setSelectedSourceId(preset.id);
      loadSourceById(preset.id);
      showToast(`Playlist "${preset.name}" carregada.`);
    },
    [loadSourceById, showToast],
  );

  // Seleção de Fonte Personalizada
  const handleSelectCustomSource = useCallback(
    (source: CustomSource) => {
      setSelectedSourceId(source.id);
      loadSourceById(source.id);
      showToast(`Playlist "${source.name}" carregada.`);
    },
    [loadSourceById, showToast],
  );

  // Adição de Fonte Personalizada
  const handleAddCustomSource = useCallback(
    (source: CustomSource) => {
      const updated = [source, ...customSources];
      setCustomSources(updated);
      setSelectedSourceId(source.id);
      loadSourceById(source.id, updated);
      showToast(`Playlist "${source.name}" adicionada.`);
    },
    [customSources, loadSourceById, showToast],
  );

  // Exclusão de Fonte Personalizada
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

  // Carregar arquivo M3U local
  const handleLoadLocalM3u = useCallback(
    async (file: File) => {
      setIsLoadingChannels(true);
      setLoadError(null);
      try {
        const text = await file.text();
        const parsed = parseM3U(text, `file-${file.name}`);
        if (parsed.length === 0) {
          throw new Error('O arquivo não contém canais M3U válidos.');
        }
        setChannels(parsed);
        const displayName = file.name.replace(/\.(m3u|m3u8|txt)$/i, '');
        setCurrentSourceName(displayName);
        setSelectedSourceId(`file-${file.name}`);
        setSelectedChannel(parsed[0] || null);
        setCurrentSection('canais');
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

  return (
    <div className="min-h-screen bg-[#070a10] text-slate-100 flex font-sans selection:bg-rose-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#0e1320] border border-rose-500/40 text-rose-300 text-xs font-semibold shadow-2xl backdrop-blur-md animate-fade-in flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-rose-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Lateral Fixa (PC) e Gaveta Deslizante (Android/Mobile) */}
      <Sidebar
        currentSection={currentSection}
        onNavigate={(sec) => {
          setCurrentSection(sec);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        recents={recents}
        onRemoveRecent={handleRemoveRecent}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenSupport={() => setIsSupportOpen(true)}
      />

      {/* Área Principal de Conteúdo (com margem para acomodar a sidebar no desktop) */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Navbar Superior */}
        <Navbar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q && currentSection === 'home') {
              setCurrentSection('explorar');
            }
          }}
          currentSourceName={currentSourceName}
          onOpenSourceModal={() => setIsSourceModalOpen(true)}
          onOpenSupport={() => setIsSupportOpen(true)}
        />

        {/* Banner de Aviso/Erro de Conexão */}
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

        {/* Conteúdo Dinâmico das Seções */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {currentSection === 'home' && (
            <HomeView
              onPlayMedia={(item) => setPlayingMedia(item)}
              onPlayChannel={handleSelectChannel}
              channels={channels}
              onNavigateSection={(sec) => setCurrentSection(sec)}
            />
          )}

          {currentSection === 'explorar' && (
            <ExploreView
              onPlayMedia={(item) => setPlayingMedia(item)}
              searchQuery={searchQuery}
            />
          )}

          {currentSection === 'canais' && (
            <LiveChannelsView
              channels={channels}
              selectedChannel={selectedChannel}
              onSelectChannel={handleSelectChannel}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              isLoading={isLoadingChannels}
              onPreviousChannel={handlePreviousChannel}
              onNextChannel={handleNextChannel}
            />
          )}

          {currentSection === 'colecoes' && (
            <CollectionsView onPlayMedia={(item) => setPlayingMedia(item)} />
          )}

          {currentSection === 'favoritos' && (
            <FavoritesTab
              favorites={favorites}
              selectedChannel={selectedChannel}
              onSelectChannel={(ch) => {
                handleSelectChannel(ch);
                setCurrentSection('canais');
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

          {currentSection === 'fontes' && (
            <SourcesTab
              selectedSourceId={selectedSourceId}
              onSelectPreset={handleSelectPreset}
              customSources={customSources}
              onSelectCustomSource={handleSelectCustomSource}
              onAddCustomSource={handleAddCustomSource}
              onDeleteCustomSource={handleDeleteCustomSource}
              onLoadLocalM3u={handleLoadLocalM3u}
            />
          )}
        </main>

        {/* Rodapé Moderno */}
        <footer className="border-t border-[#1a2233] bg-[#0a0d14] py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 mt-auto">
          <span>
            <strong className="text-white">MEGAFLIX / Souza IPTV</strong> — Multiplataforma para PC e Android.
          </span>
          <span>
            Listas públicas integradas com{' '}
            <a
              href="https://github.com/iptv-org/iptv"
              target="_blank"
              rel="noreferrer"
              className="text-rose-400 hover:underline"
            >
              iptv-org
            </a>
          </span>
        </footer>
      </div>

      {/* Modal de Player Cinematográfico para Filmes / Séries */}
      <MediaModal item={playingMedia} onClose={() => setPlayingMedia(null)} />

      {/* Modal de Gerenciamento de Playlists M3U */}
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

      {/* Modal de Informações e Suporte */}
      <InfoModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </div>
  );
};
