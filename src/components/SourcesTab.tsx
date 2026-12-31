import React, { useState } from 'react';
import {
  Globe,
  Plus,
  Trash2,
  Check,
  Search,
  Sparkles,
  FolderOpen,
  Server,
} from 'lucide-react';
import type { CustomSource, PlaylistPreset } from '../types';
import { ALL_PRESETS, buildXtreamCodesUrl } from '../lib/playlists';

interface SourcesTabProps {
  selectedSourceId: string;
  onSelectPreset: (preset: PlaylistPreset) => void;
  customSources: CustomSource[];
  onSelectCustomSource: (source: CustomSource) => void;
  onAddCustomSource: (source: CustomSource) => void;
  onDeleteCustomSource: (id: string) => void;
  onLoadLocalM3u: (file: File) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const SourcesTab: React.FC<SourcesTabProps> = ({
  selectedSourceId,
  onSelectPreset,
  customSources,
  onSelectCustomSource,
  onAddCustomSource,
  onDeleteCustomSource,
  onLoadLocalM3u,
}) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'url' | 'xtream'>('url');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // URL inputs
  const [nameInput, setNameInput] = useState('');
  const [urlInput, setUrlInput] = useState('');

  // Xtream inputs
  const [xtreamName, setXtreamName] = useState('');
  const [xtreamServer, setXtreamServer] = useState('');
  const [xtreamUser, setXtreamUser] = useState('');
  const [xtreamPass, setXtreamPass] = useState('');

  const filteredPresets = ALL_PRESETS.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === 'url') {
      const name = nameInput.trim();
      const url = urlInput.trim();
      if (!name) {
        setFormError('Informe um nome para a lista.');
        return;
      }
      if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
        setFormError('Informe uma URL iniciando com http:// ou https://');
        return;
      }

      onAddCustomSource({
        id: `custom-${Date.now()}`,
        name,
        url,
        addedAt: Date.now(),
      });
      setNameInput('');
      setUrlInput('');
      setShowAddForm(false);
    } else {
      if (!xtreamServer.trim() || !xtreamUser.trim() || !xtreamPass.trim()) {
        setFormError('Preencha servidor, usuário e senha do Xtream Codes.');
        return;
      }
      const url = buildXtreamCodesUrl(xtreamServer, xtreamUser, xtreamPass);
      const name = xtreamName.trim() || `Xtream: ${xtreamUser.trim()}`;

      onAddCustomSource({
        id: `xtream-${Date.now()}`,
        name,
        url,
        addedAt: Date.now(),
      });
      setXtreamServer('');
      setXtreamUser('');
      setXtreamPass('');
      setXtreamName('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 animate-fade-in">
      {/* Top Banner & Quick Actions */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-rose-950/40 via-purple-950/20 to-[#0a0d14] border border-rose-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
              Canais, Filmes & Séries
            </span>
            <span className="text-xs text-slate-400">iptv-org / FAST TV / Xtream Codes / M3U</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Gerenciador de Playlists & Provedores
          </h2>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Descubra canais abertos de filmes e séries da Pluto TV e iptv-org, adicione links M3U ou faça login via servidor Xtream Codes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 transition cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Adicionar Lista
          </button>

          <label className="px-3.5 py-2 rounded-xl bg-[#121826] hover:bg-slate-800 text-slate-200 border border-[#1f293d] text-xs font-semibold transition cursor-pointer flex items-center gap-1.5">
            <FolderOpen className="w-4 h-4 text-rose-400" />
            <span>Abrir .M3U</span>
            <input
              type="file"
              accept=".m3u,.m3u8,text/plain"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onLoadLocalM3u(f);
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Formulário de Adicionar URL ou Xtream Codes */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="p-4 sm:p-5 rounded-2xl bg-[#0a0d14] border border-rose-500/40 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#1a2233] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode('url')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'url' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                URL M3U / M3U8
              </button>
              <button
                type="button"
                onClick={() => setMode('xtream')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                  mode === 'xtream' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                Xtream Codes (VOD)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Fechar
            </button>
          </div>

          {formError && <p className="text-xs text-rose-400">{formError}</p>}

          {mode === 'url' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome da Lista</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ex: Minha Lista de Filmes"
                  className="w-full px-3 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">URL M3U / M3U8</label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://exemplo.com/canais.m3u"
                  className="w-full px-3 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Servidor (Host + Porta)</label>
                <input
                  type="text"
                  value={xtreamServer}
                  onChange={(e) => setXtreamServer(e.target.value)}
                  placeholder="http://iptv.exemplo.com:8080"
                  className="w-full px-3 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none font-mono"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Usuário</label>
                  <input
                    type="text"
                    value={xtreamUser}
                    onChange={(e) => setXtreamUser(e.target.value)}
                    placeholder="Usuário da lista"
                    className="w-full px-3 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Senha</label>
                  <input
                    type="password"
                    value={xtreamPass}
                    onChange={(e) => setXtreamPass(e.target.value)}
                    placeholder="Senha da lista"
                    className="w-full px-3 py-2 rounded-xl bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 rounded-lg bg-[#121826] text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer shadow"
            >
              Salvar e Carregar
            </button>
          </div>
        </form>
      )}

      {/* Minhas Playlists Personalizadas Salvas */}
      {customSources.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            Minhas Playlists Salvas ({customSources.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {customSources.map((cs) => {
              const isSelected = selectedSourceId === cs.id;
              return (
                <div
                  key={cs.id}
                  onClick={() => onSelectCustomSource(cs)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-3 text-left ${
                    isSelected
                      ? 'bg-rose-500/15 border-rose-500/60 shadow-lg shadow-rose-500/10'
                      : 'bg-[#0a0d14] hover:bg-[#121826] border-[#1a2233]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-white truncate">{cs.name}</span>
                      {isSelected && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          Ativa
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate font-mono">{cs.url}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1a2233] text-xs text-slate-400">
                    <span className="text-[11px]">Personalizada</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomSource(cs.id);
                      }}
                      className="p-1 rounded text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                      title="Excluir playlist"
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

      {/* Catálogo de Playlists Públicas (Filmes, Séries, Países, etc.) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-rose-500" />
            Catálogo Integrado (iptv-org, Pluto TV, Filmes & Séries)
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar por nome, categoria ou país..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#121826] border border-[#1f293d] focus:border-rose-500 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {filteredPresets.map((preset) => {
            const isSelected = selectedSourceId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-rose-500/15 border-rose-500/60 shadow-lg shadow-rose-500/10'
                    : 'bg-[#0a0d14] hover:bg-[#121826] border-[#1a2233]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {preset.flag && <span className="text-base">{preset.flag}</span>}
                      <span className="text-xs font-bold text-white">{preset.name}</span>
                    </div>
                    {preset.badge && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {preset.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                    {preset.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#1a2233] text-xs">
                  <span className="text-[10px] font-mono text-slate-500 truncate max-w-[180px]">
                    {preset.url.replace('https://iptv-org.github.io/iptv/', '').replace('https://raw.githubusercontent.com/', 'github/')}
                  </span>
                  {isSelected ? (
                    <span className="text-rose-400 font-bold text-xs flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Ativa
                    </span>
                  ) : (
                    <span className="text-slate-400 hover:text-white text-xs font-medium">
                      Carregar →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
