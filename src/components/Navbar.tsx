import React from 'react';
import { Menu, Search, Radio, User, Info, X } from 'lucide-react';

interface NavbarProps {
  onOpenMobileSidebar: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentSourceName: string;
  onOpenSourceModal: () => void;
  onOpenSupport: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileSidebar,
  searchQuery,
  onSearchChange,
  currentSourceName,
  onOpenSourceModal,
  onOpenSupport,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0a0d14]/90 backdrop-blur-md border-b border-[#1a2233]/70 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Lado Esquerdo: Botão Hamburger (mobile) + Busca */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 lg:hidden cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar..."
            className="w-full pl-9 pr-8 py-1.5 rounded-full bg-[#121826] border border-[#1f293d] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/50 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Lado Direito: Troca de Playlist + Entrar */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={onOpenSourceModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121826] border border-[#1f293d] hover:border-rose-500/50 text-slate-300 hover:text-white text-xs font-semibold transition cursor-pointer max-w-[140px] sm:max-w-[200px]"
          title="Alternar lista iptv-org ou personalizada"
        >
          <Radio className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="truncate">{currentSourceName}</span>
        </button>

        <button
          onClick={onOpenSupport}
          className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          title="Guia PC e Android"
        >
          <Info className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSupport}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition cursor-pointer"
        >
          <User className="w-3.5 h-3.5" />
          <span>Entrar</span>
        </button>
      </div>
    </header>
  );
};
