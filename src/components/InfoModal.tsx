import React from 'react';
import {
  X,
  Smartphone,
  Monitor,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Sobre o Souza IPTV</h2>
              <p className="text-xs text-slate-400">
                Guia de uso no PC e no Android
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

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-300">
          {/* Seção PC */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
              <Monitor className="w-4 h-4" />
              <span>Como usar no PC</span>
            </div>
            <ul className="space-y-2 text-slate-300 text-xs leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Navegador / PWA:</strong> Abra no Chrome, Edge ou Brave e clique no ícone de "Instalar aplicativo" na barra de endereços para ter uma janela dedicada e atalho na sua Área de Trabalho.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>App Desktop (Electron):</strong> O projeto já possui a configuração do Electron pronta. Execute <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono">npm run desktop</code> para abrir como programa nativo de computador ou <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono">npm run desktop:build</code> para gerar o instalador (.exe / .AppImage).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Atalhos de teclado:</strong> Espaço (Play/Pausa), <kbd className="px-1 bg-slate-800 rounded">F</kbd> (Tela cheia), <kbd className="px-1 bg-slate-800 rounded">M</kbd> (Mudo), Setas cima/baixo (Volume), <kbd className="px-1 bg-slate-800 rounded">P</kbd> (Picture-in-picture).
                </span>
              </li>
            </ul>
          </div>

          {/* Seção Android */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Smartphone className="w-4 h-4" />
              <span>Como usar no Android</span>
            </div>
            <ul className="space-y-2 text-slate-300 text-xs leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>PWA (Direto pelo Chrome/Firefox):</strong> Acesse o link no celular, abra o menu de 3 pontos do navegador e toque em <em>"Adicionar à tela inicial"</em> ou <em>"Instalar app"</em>. Ele vira um app independente em tela cheia!
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>APK Nativo (Capacitor):</strong> O projeto está integrado ao Capacitor. Para gerar o APK Android com suporte completo a tráfego HTTP sem bloqueios, basta rodar <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono">npm run cap:sync</code> e compilar pelo Android Studio.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Integração com VLC e MX Player:</strong> No player do app há botões diretos para abrir o fluxo do canal no VLC ou MX Player instalados no Android.
                </span>
              </li>
            </ul>
          </div>

          {/* Sobre o Catálogo iptv-org */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs leading-relaxed text-slate-400">
            <div className="flex items-center gap-2 text-white font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>Origem dos Canais (iptv-org)</span>
            </div>
            <p>
              Os canais listados provêm do repositório público{' '}
              <a
                href="https://github.com/iptv-org/iptv"
                target="_blank"
                rel="noreferrer"
                className="text-sky-400 hover:underline inline-flex items-center gap-1 font-mono"
              >
                iptv-org/iptv <ExternalLink className="w-3 h-3" />
              </a>
              , uma coleção colaborativa de transmissões abertas e autorizadas de todo o mundo. Nenhum arquivo de vídeo é hospedado neste projeto.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-semibold text-white transition cursor-pointer"
          >
            Entendi, voltar ao app
          </button>
        </div>
      </div>
    </div>
  );
};
