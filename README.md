# 📺 Souza IPTV

Aplicativo moderno de IPTV multiplataforma para **PC** (Navegador, PWA e Electron Desktop) e **Android** (PWA e APK Nativo via Capacitor), integrado ao catálogo aberto de canais públicos do [iptv-org/iptv](https://github.com/iptv-org/iptv).

---

## ✨ Recursos

- ⚡ **Multiplataforma Real**:
  - **PC**: Roda direto no navegador (Chrome, Edge, Brave, Firefox), como PWA instalável com atalho na Área de Trabalho ou como aplicativo Desktop nativo (Electron).
  - **Android**: Roda no navegador mobile com visual otimizado, instalável como PWA em tela cheia ou como APK nativo via Capacitor.
- 📡 **Catálogo Oficial iptv-org Integrado**:
  - Seleção por país (Brasil 🇧🇷, Portugal 🇵🇹, Estados Unidos 🇺🇸, Espanha 🇪🇸, Argentina 🇦🇷, etc.).
  - Seleção por categoria (Notícias, Esportes, Filmes, Séries, Infantil, Documentários, etc.).
  - Lista global com milhares de canais abertos de todo o mundo.
- 📂 **Suporte Completo a Listas Próprias**:
  - Adicione qualquer URL M3U ou M3U8 da internet.
  - Carregue arquivos `.m3u` ou `.m3u8` locais direto do seu computador ou celular sem precisar hospedar na web.
- 🎬 **Player Avançado HLS**:
  - Reprodução de fluxos adaptativos com baixa latência via Hls.js e fallback nativo.
  - Seletor de qualidade/resolução (1080p, 720p, 480p, Auto).
  - Modo Picture-in-Picture (PiP) para assistir enquanto faz outras tarefas no PC.
  - Proporção ajustável (Original / Preencher tela cheia sem bordas pretas).
  - Navegação rápida entre canais (Anterior / Próximo).
  - Detecção e tratamento proativo de streams HTTP / Mixed Content e Geo-block.
- 📱 **Integração com Players Externos**:
  - Botão de 1 toque para abrir o sinal no **VLC** ou **MX Player** (muito útil no Android para transmissões que exigem codecs externos ou HTTP puro).
- ⭐ **Favoritos & Histórico**:
  - Salve seus canais favoritos com 1 clique (persistidos localmente no dispositivo).
- 🧪 **Modo Demonstração Offline**:
  - Acompanha canais e streams de teste públicos embutidos (`public/demo.m3u`), garantindo que o app funcione imediatamente mesmo sem conexão com a lista externa do iptv-org.
- ⌨️ **Atalhos de Teclado no PC**:
  - `Espaço` ou `K`: Reproduzir / Pausar
  - `F`: Alternar Tela Cheia
  - `M`: Ativar / Desativar Mudo
  - `↑` / `↓`: Aumentar / Diminuir Volume
  - `P`: Alternar Picture-in-Picture

---

## 🚀 Como Executar

### 1. Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### 2. Instalação e Desenvolvimento
```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento (PC e Mobile na rede local)
npm run dev
```

Acesse no seu navegador: `http://localhost:5173`

---

## 💻 Como Rodar e Instalar no PC

### Opção A: Como PWA (Recomendado - Rápido e Sem Instalar Nada Extra)
1. Abra o app no **Google Chrome**, **Microsoft Edge** ou **Brave**.
2. Clique no ícone de computador com seta para baixo (ou no botão **"Instalar aplicativo"**) na barra de endereços do navegador.
3. O Souza IPTV abrirá em uma janela própria, sem barras do navegador, com ícone próprio na sua barra de tarefas e Área de Trabalho!

### Opção B: Como Aplicativo Desktop Nativo (Electron)
O projeto já conta com o Electron configurado em `electron/main.cjs`. No desktop, o aplicativo tem a grande vantagem de **desbloquear transmissões HTTP** e permitir cabeçalhos personalizados (como Referer) sem restrições de CORS de navegadores comuns.

```bash
# Rodar em modo desktop
npm run desktop

# Gerar instalador para Windows (.exe), Linux (.AppImage) ou Mac (.dmg)
npm run desktop:build
```

---

## 📱 Como Rodar e Instalar no Android

### Opção A: Como PWA (Instalação Instantânea no Celular)
1. No seu celular Android, abra o navegador (Chrome ou Firefox) e acesse o endereço do app.
2. Toque no menu de 3 pontinhos no canto superior direito do navegador.
3. Selecione **"Adicionar à tela inicial"** ou **"Instalar aplicativo"**.
4. O ícone do Souza IPTV será fixado na gaveta de aplicativos do seu celular e abrirá em tela cheia como se fosse um app da Play Store!

### Opção B: Como Aplicativo APK Nativo (Capacitor)
O projeto já possui o projeto Android nativo configurado na pasta `android/`, com:
- Permissão de rede e internet no `AndroidManifest.xml`.
- `android:usesCleartextTraffic="true"` para garantir que streams HTTP funcionem sem bloqueio do Android 9+.

Para compilar o APK:
```bash
# 1. Sincronizar os arquivos web compilados com o projeto Android
npm run cap:sync

# 2. Abrir o projeto no Android Studio
npm run cap:open
```

No Android Studio:
1. Aguarde o Gradle sincronizar.
2. Vá no menu **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
3. O arquivo `app-debug.apk` será gerado na pasta `android/app/build/outputs/apk/debug/`.
4. Transfira para o seu celular Android e instale!

---

## 📺 Estrutura de Listas de Filmes, Séries & TV

O Souza IPTV suporta múltiplas fontes e formatos:

1. **Filmes & Séries Públicos (iptv-org / FAST TV)**:
   - **Filmes & Cinema 24h**: `https://iptv-org.github.io/iptv/categories/movies.m3u` (Mais de 700 canais contínuos de filmes).
   - **Séries & Maratona**: `https://iptv-org.github.io/iptv/categories/series.m3u` (Mais de 450 canais de maratona de séries).
   - **Pluto TV Brasil**: Canais gratuitos de filmes da Pluto TV (Cine Sucessos, Ação, Comédia, Terror, Anime).
   - **Samsung TV Plus Brasil**: Canais FAST da Samsung dedicados a entretenimento e cinema.
   - **Nexonic Open Cinema**: Filmes em domínio público, faroestes, clássicos sci-fi e noir.

2. **Xtream Codes API (VOD / Filmes & Séries sob Demanda)**:
   - Se você possui um serviço ou provedor de IPTV, basta inserir:
     - **Servidor** (ex: `http://servidor.xyz:8080`)
     - **Usuário**
     - **Senha**
   - O Souza IPTV gera automaticamente o endpoint compatível M3U Plus com todas as categorias de filmes, séries e TV ao vivo.

3. **Arquivos Locais e Links Personalizados**:
   - Faça upload de arquivos `.m3u` ou cole qualquer link direto da web na aba **Playlists / Fontes**.

---

## 📁 Estrutura do Projeto

```
Souza_IPTV/
├── android/                   # Projeto nativo Android (Capacitor)
│   └── app/src/main/
│       └── AndroidManifest.xml # Permissões de Internet e Cleartext Traffic (HTTP)
├── electron/
│   └── main.cjs              # Processo principal do Electron para Desktop (PC)
├── public/
│   ├── demo.m3u              # Playlist de demonstração e testes offline
│   ├── icon.svg              # Ícone SVG em alta resolução do app
│   └── manifest.json         # Manifesto PWA para instalação no Android e PC
├── src/
│   ├── components/
│   │   ├── ChannelCard.tsx   # Card com logo, resolução, tags e favorito
│   │   ├── ChannelList.tsx   # Lista com busca instantânea, categorias e paginação
│   │   ├── FavoritesTab.tsx  # Aba de favoritos com busca e gerenciamento
│   │   ├── Header.tsx        # Topbar com seletor de fonte, abas e status
│   │   ├── InfoModal.tsx     # Guia interativo para PC e Android
│   │   ├── SourceModal.tsx   # Modal de seleção rápida de playlists
│   │   ├── SourcesTab.tsx    # Gerenciador completo de fontes e playlists
│   │   └── VideoPlayer.tsx   # Player HLS com controles, proporção, PiP e VLC
│   ├── lib/
│   │   ├── externalPlayer.ts # Abertura no VLC e MX Player via Android Intents
│   │   ├── m3u.ts            # Parser robusto de M3U (#EXTINF, #EXTGRP, #EXTVLCOPT)
│   │   ├── playlists.ts      # Catálogo oficial do iptv-org categorizado
│   │   └── storage.ts        # Persistência local (favoritos, histórico, cache)
│   ├── types.ts              # Definições de tipos TypeScript
│   ├── App.tsx               # Componente principal e orquestrador
│   ├── index.css             # Estilos Tailwind CSS e customizações
│   └── main.tsx              # Ponto de entrada React
├── tests/
│   └── m3u.test.ts           # Testes unitários do parser M3U e storage
├── capacitor.config.ts       # Configuração do Capacitor para Android
├── package.json              # Scripts e dependências
├── tsconfig.json             # Configuração TypeScript
└── vite.config.ts            # Configuração Vite e Tailwind CSS
```

---

## 🧪 Testes

Para rodar os testes unitários automatizados:
```bash
npm test
```

---

## ⚖️ Aviso Legal

Este aplicativo não hospeda nenhum arquivo de vídeo ou fluxo de transmissão. Ele atua como reprodutor de mídia para links públicos disponibilizados pela comunidade do [iptv-org](https://github.com/iptv-org/iptv) ou fornecidos pelo próprio usuário.
