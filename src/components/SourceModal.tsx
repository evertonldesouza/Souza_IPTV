import React, { useState } from 'react';
import {
  X,
  Radio,
  Plus,
  Trash2,
  Upload,
  Globe,
  Check,
  AlertCircle,
  FolderOpen,
  Server,
} from 'lucide-react';
import type { CustomSource, PlaylistPreset } from '../types';
import { PRESET_GROUPS, buildXtreamCodesUrl } from '../lib/playlists';

interface SourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSourceId: string;
  onSelectPreset: (preset: PlaylistPreset) => void;
  customSources: CustomSource[];
  onSelectCustomSource: (source: CustomSource) => void;
  onAddCustomSource: (source: CustomSource) => void;
  onDeleteCustomSource: (id: string) => void;
  onLoadLocalM3u: (file: File) => void;
}

export const SourceModal: React.FC<SourceModalProps> = ({
  isOpen,
  onClose,
  selectedSourceId,
  onSelectPreset,
  customSources,
  onSelectCustomSource,
  onAddCustomSource,
  onDeleteCustomSource,
  onLoadLocalM3u,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom' | 'xtream' | 'upload'>('presets');
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');

  // Xtream Codes inputs
  const [xtreamName, setXtreamName] = useState('');
  const [xtreamServer, setXtreamServer] = useState('');
  const [xtreamUser, setXtreamUser] = useState('');
  const [xtreamPass, setXtreamPass] = useState('');

  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const name = customName.trim();
    const url = customUrl.trim();

    if (!name) {
      setError('Por favor, informe um nome para a playlist.');
      return;
    }
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      setError('Informe uma URL válida iniciando com http:// ou https://');
      return;
    }

    const newSource: CustomSource = {
      id: `custom-${Date.now()}`,
      name,
      url,
      addedAt: Date.now(),
    };

    onAddCustomSource(newSource);
    setCustomName('');
    setCustomUrl('');
    setActiveTab('presets');
  };

  const handleAddXtream = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!xtreamServer.trim() || !xtreamUser.trim() || !xtreamPass.trim()) {
      setError('Preencha o servidor, usuário e senha da sua conta Xtream Codes.');
      return;
    }

    const generatedUrl = buildXtreamCodesUrl(xtreamServer, xtreamUser, xtreamPass);
    const name = xtreamName.trim() || `Xtream: ${xtreamUser.trim()}`;

    const newSource: CustomSource = {
      id: `xtream-${Date.now()}`,
      name,
      url: generatedUrl,
      addedAt: Date.now(),
    };

    onAddCustomSource(newSource);
    setXtreamServer('');
    setXtreamUser('');
    setXtreamPass('');
    setXtreamName('');
    setActiveTab('presets');
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadLocalM3u(file);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Fontes de Playlists (TV, Filmes & Séries)</h2>
              <p className="text-xs text-slate-400">
                Selecione listas abertas, FAST TV ou conecte suas listas de filmes e séries.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-4 pt-2 gap-2 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('presets')}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'presets'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Listas Públicas & Filmes
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'custom'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            URL M3U / M3U8
          </button>
          <button
            onClick={() => setActiveTab('xtream')}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'xtream'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            Xtream Codes (VOD)
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'upload'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Arquivo Local
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'presets' && (
            <div className="space-y-5">
              {/* Se houver listas personalizadas adicionadas pelo usuário */}
              {customSources.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Minhas Listas Adicionadas ({customSources.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {customSources.map((cs) => {
                      const isSelected = selectedSourceId === cs.id;
                      return (
                        <div
                          key={cs.id}
                          onClick={() => {
                            onSelectCustomSource(cs);
                            onClose();
                          }}
                          className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-rose-500/15 border-rose-500/50'
                              : 'bg-slate-800/40 hover:bg-slate-800/80 border-slate-700/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{cs.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{cs.url}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isSelected && <Check className="w-4 h-4 text-rose-500" />}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCustomSource(cs.id);
                              }}
                              className="p-1.5 rounded text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                              title="Remover lista"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Grupos de Presets do iptv-org, Pluto TV, Filmes & Séries */}
              {PRESET_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.items.map((preset) => {
                      const isSelected = selectedSourceId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            onSelectPreset(preset);
                            onClose();
                          }}
                          className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                            isSelected
                              ? 'bg-rose-500/15 border-rose-500/50 shadow-md shadow-rose-500/10'
                              : 'bg-slate-800/40 hover:bg-slate-800/80 border-slate-700/60'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 mb-1">
                              {preset.flag && <span className="text-sm">{preset.flag}</span>}
                              <span className="text-xs font-bold text-white truncate">{preset.name}</span>
                              {preset.badge && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                  {preset.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2">{preset.description}</p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'custom' && (
            <form onSubmit={handleAddCustom} className="space-y-4">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 leading-relaxed">
                Adicione qualquer link de playlist M3U/M3U8 da internet que contenha canais, filmes ou séries. Os títulos e categorias serão catalogados automaticamente.
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Nome da playlist</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Ex: Filmes & Séries VOD"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">URL da playlist M3U / M3U8</label>
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://exemplo.com/lista-filmes.m3u"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('presets')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar playlist
                </button>
              </div>
            </form>
          )}

          {activeTab === 'xtream' && (
            <form onSubmit={handleAddXtream} className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 leading-relaxed">
                <strong>Padrão Xtream Codes:</strong> Usado pela grande maioria dos servidores de IPTV que oferecem catálogos gigantescos de filmes e séries sob demanda (VOD). Basta digitar o endereço do servidor, usuário e senha.
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome de identificação (opcional)</label>
                <input
                  type="text"
                  value={xtreamName}
                  onChange={(e) => setXtreamName(e.target.value)}
                  placeholder="Ex: Meu Servidor de Filmes"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Servidor (Host ou URL com porta)</label>
                <input
                  type="text"
                  value={xtreamServer}
                  onChange={(e) => setXtreamServer(e.target.value)}
                  placeholder="http://servidor.xyz:8080"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Usuário</label>
                  <input
                    type="text"
                    value={xtreamUser}
                    onChange={(e) => setXtreamUser(e.target.value)}
                    placeholder="Seu usuário"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Senha</label>
                  <input
                    type="password"
                    value={xtreamPass}
                    onChange={(e) => setXtreamPass(e.target.value)}
                    placeholder="Sua senha"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-500 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('presets')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Server className="w-4 h-4" />
                  Conectar Xtream Codes
                </button>
              </div>
            </form>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4 text-center">
              <div className="p-8 border-2 border-dashed border-slate-700 hover:border-rose-500 rounded-2xl bg-slate-950/40 flex flex-col items-center justify-center transition group">
                <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-3 group-hover:scale-105 transition">
                  <FolderOpen className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">Selecione um arquivo .m3u ou .m3u8</h4>
                <p className="text-xs text-slate-400 max-w-sm mb-4">
                  Se você já tem uma lista de filmes e séries salva no PC ou no celular Android, basta abri-la diretamente.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer shadow-lg shadow-rose-500/20 transition">
                  <Upload className="w-4 h-4" />
                  <span>Procurar arquivo no dispositivo</span>
                  <input
                    type="file"
                    accept=".m3u,.m3u8,text/plain"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
