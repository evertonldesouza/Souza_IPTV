import React from 'react';
import {
  Home,
  Compass,
  Tv,
  Film,
  Star,
  Radio,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';
import type { SavedChannel } from '../lib/storage';

interface SidebarProps {
  currentSection: NavSection;
  onNavigate: (section: NavSection) => void;
  recents: SavedChannel[];
  onRemoveRecent: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenSupport: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onNavigate,
  recents,
  onRemoveRecent,
  isOpenMobile,
  onCloseMobile,
  onOpenSupport,
}) => {
  const navItems = [
    { id: 'home' as NavSection, label: 'Home', icon: Home },
    { id: 'explorar' as NavSection, label: 'Explorar', icon: Compass },
    { id: 'canais' as NavSection, label: 'Canais', icon: Tv },
    { id: 'colecoes' as NavSection, label: 'Coleções', icon: Film },
    { id: 'favoritos' as NavSection, label: 'Favoritos', icon: Star },
    { id: 'fontes' as NavSection, label: 'Playlists / Fontes', icon: Radio },
  ];

  return (
    <>
      {/* Backdrop para mobile */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0a0d14] border-r border-[#1a2233] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand / Logo */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#1a2233]/60 shrink-0">
          <div
            onClick={() => {
              onNavigate('home');
              onCloseMobile();
            }}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white shadow-md shadow-rose-500/20 group-hover:scale-105 transition">
              <Tv className="w-4 h-4" />
            </div>
            <span className="text-xl font-black tracking-tight text-white flex items-center">
              MEGA<span className="text-rose-500">FLIX</span>
            </span>
          </div>

          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="p-4 space-y-1 overflow-y-auto shrink-0">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = currentSection === id;
            return (
              <button
                key={id}
                onClick={() => {
                  onNavigate(id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer ${
                  isActive
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-rose-500' : 'text-slate-400'}`} />
                <span>{label}</span>
              </button>
            );
          })}

          <button
            onClick={() => {
              onOpenSupport();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition text-left cursor-pointer"
          >
            <Send className="w-4 h-4 text-slate-400" />
            <span>Suporte & Guia</span>
          </button>
        </div>

        {/* Seção Meu Histórico (idêntica à referência!) */}
        <div className="flex-1 overflow-y-auto px-4 py-2 border-t border-[#1a2233]/60">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-3 py-2">
            Meu Histórico
          </div>

          {recents.length === 0 ? (
            <div className="px-3 py-3 text-xs text-slate-600">
              Nenhum canal assistido recentemente.
            </div>
          ) : (
            <div className="space-y-1">
              {recents.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center justify-between px-3 py-1.5 rounded-lg hover:bg-slate-800/40 text-xs transition"
                >
                  <span className="truncate text-slate-300 group-hover:text-white max-w-[130px]">
                    {item.name}
                  </span>
                  <button
                    onClick={() => onRemoveRecent(item.id)}
                    className="text-[10px] text-slate-500 hover:text-rose-400 transition cursor-pointer flex items-center gap-1"
                  >
                    <span>Remover</span>
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rodapé da Sidebar */}
        <div className="p-3 border-t border-[#1a2233]/60 text-[11px] text-slate-500 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            PC & Android
          </span>
          <span className="font-mono text-[10px] text-slate-600">v1.2</span>
        </div>
      </aside>
    </>
  );
};
