# Protocolo Mestre de Engenharia de Software (Superpowers + Branch Única + Zero Rastro de IA)

Diretrizes obrigatórias e inegociáveis para desenvolvimento no repositório Souza IPTV.

---

## 1. Descoberta Automática do Projeto
- Inspecionar `README.md`, `package.json`, configurações do Vite, Capacitor e Electron antes de qualquer alteração.
- Identificar branch de trabalho e branch base (`main`).

---

## 2. Metodologia Superpowers (6 Etapas)
1. **Etapa 0 — Sincronização & Branch Única:**
   - Repositório mantido limpo: `main` + no máximo 1 branch de trabalho ativa.
   - Sem branches órfãs ou acumuladas.
2. **Etapa 1 — Diagnóstico de Causa-Raiz:**
   - Investigação de fluxo ponta a ponta sem tentativa e erro.
3. **Etapa 2 — Plano Cirúrgico:**
   - Lista exata de arquivos, YAGNI, DRY e funções puras para cálculos e regras de negócio.
4. **Etapa 3 — TDD Real:**
   - Ciclo `RED -> GREEN -> REFACTOR`. Testes com dados reais sem mocks frágeis.
5. **Etapa 4 — Auto-Revisão Crítica (`git diff`):**
   - Segurança, proteção de dados, zero exposição de segredos/tokens, estados de loading/empty/error na UI, acessibilidade e responsividade.
6. **Etapa 5 — Verificação Real Obrigatória:**
   - Comprovação com saída limpa: checagem de tipos, testes (`npm test`) e build de produção (`npm run build`).

---

## 3. Política de Autoria 100% Humana & Zero Rastro de IA
- Proibido commitar com autoria ou e-mail de bot/agente/noreply de plataformas automatizadas.
- Proibido incluir trailers como `Co-authored-by:` de bots ou ferramentas automatizadas.
- Mensagens de commit estritamente no padrão Conventional Commits em português ou padrão do projeto.
- Modo preferencial: alterações prontas na working tree e comandos entregues em blocos Windows PowerShell (um por linha, sem `&&`) para execução pelo mantenedor.
