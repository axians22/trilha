# Plano: visual do roadpath no Trilha inteiro e os estudos de DSA

Pedido do dono (2026-12-09): trazer para o Trilha tudo o que foi criado na trilha Data Structures & Algorithms do
roadpath, e refazer do zero o visual do Trilha inteiro igual ao do roadpath.

## Decisões do dono

1. O **Trilha inteiro** ganha o visual do roadpath (não só as páginas de DSA). Substitui a regra visual do mockup
   ("gelo, tinta, azul-petróleo", Space Grotesk + Inter, cor só por token) no `CLAUDE.md`.
2. **Só tema claro**, como o roadpath: saem o seletor de tema, `lib/theme.ts` e o modo escuro.
3. As lições atuais de `/aprender` (nunca commitadas: `lib/lessons/`, `components/lessons/`, `LicaoPage`,
   `AprenderPage`, `Lessons.spec`) são **apagadas** e substituídas pelos estudos do roadpath.
4. O roadpath **não muda**: os estudos ficam nos dois projetos. A cópia do Trilha passa a ter vida própria.

## Decisões minhas (as mais simples; o dono pode trocar)

- **Conteúdo dos estudos em inglês**, igual ao roadpath; a moldura (menu, índice, botões da página) em português.
- **"Concluir" de cada tópico guardado no navegador** (localStorage), sem backend: o roadpath grava no servidor dele,
  e o Trilha não tem essa tabela. Progresso por pessoa no servidor fica para depois, se o dono quiser.
- **Estudos em JavaScript (`.jsx`) dentro do projeto TypeScript**, copiados como estão: `allowJs` no tsconfig, sem
  `checkJs`. Reescrever 12 estudos em TS não muda nada para o aluno e atrasa o pedido.
- **Os símbolos ◀ ▶ dos controles viram ícones SVG** (no Windows o ▶ aparece como emoji, e o Trilha proíbe emoji).
  O "📌" do título da lista de tópicos sai.
- Largura da coluna: `max-w-3xl` como o roadpath; as telas do mentor com tabela (turma, convites) usam uma coluna larga.
- Botões com as classes do roadpath (`.btn`, `.btn-primary` índigo, `.btn-ghost`), sem a altura mínima de 44px do
  Trilha atual: o pedido é ficar igual.

## Arquitetura

```
frontend/src/
  index.css            Tailwind com a paleta padrão + camada do roadpath (.btn, .panel, .field) e animações
  components/Layout    barra fixa branca com desfoque, "Trilha" em índigo, links (Início, Aprender) e a conta
  components/ui/*      Button, Notice, Avatar no visual novo (button-styles.ts mapeia para .btn-*)
  pages/*              todas as telas reescritas com as classes do roadpath (sem var(--token))
  estudos/             cópia do roadpath, em JS:
    ui.jsx, icons.jsx  componentes de caderno (Box, QA, Table, Quiz, Hub...) e ícones usados nas capas
    dsa/               motor: trace.js, player.jsx (velocidade, tocador, CodeTracer), ui.jsx (ArrayView, ChoiceLab)
    bigO/ hashMap/ twoPointers/ slidingWindow/ stack/ binarySearch/ linkedList/
    trees/ graphs/ heap/ backtracking/ dynamicProgramming/
    index.js           ESTUDOS (os 12) e MODULOS (a ordem do currículo, com o vídeo de cada um)
  pages/EstudosPage    /aprender: módulos e estudos, com o progresso de cada um
  pages/EstudoPage     /aprender/:slug?topico=: capa, um tópico por página, índice, vídeo, anterior/próximo
```

Fluxo de dados: tudo estático no bundle; o único estado persistente é o conjunto de tópicos concluídos
(`localStorage`, chave `trilha-estudos-concluidos`). Os passos das animações e dos rastreios saem de funções puras
(testadas sem tela); a tela só reproduz.

## Revisão

| Seção | Nota | O que falta para 10 |
|---|---|---|
| Arquitetura | 8 | A cópia diverge do roadpath com o tempo: registrar no progresso que o Trilha é a cópia de 2026-12-09. |
| Fluxo e estados | 9 | Tópico inválido na URL cai na capa; estudo inválido volta para /aprender. |
| Casos de borda | 8 | localStorage bloqueado: o "Concluir" funciona enquanto a página estiver aberta (mesmo padrão do tema antigo). |
| Listas | 10 | Não há listas do servidor novas; a lista de estudos é fixa (12). |
| Segurança | 9 | Nada novo no backend; o vídeo usa youtube-nocookie. Conferir se o CSP do nginx permite o iframe e a imagem do YouTube. |
| Testes | 8 | Ver matriz abaixo. |
| Migração e rollback | 9 | Sem banco. Rollback é reverter o commit. As lições apagadas não têm volta (decisão do dono). |

## Testes

- Unidade (vitest, já vêm do roadpath): lógica de cada estudo (rastreios rodam, linhas dentro do código, resultados
  certos) e o render de cada página de cada estudo.
- Telas (testing-library): `/aprender` lista os 12 estudos nos módulos; abrir um estudo mostra a capa; próximo e
  anterior trocam de tópico; "Concluir" marca e sobrevive ao recarregar; estudo inexistente volta para a lista.
- Os testes atuais das telas (Trail, Convites) continuam passando depois da troca de visual.
- `npm run typecheck`, `npm run lint` e `npm run build` limpos.
- Navegador (Playwright local): todas as telas do aluno e do mentor e as 12 páginas de estudo, em 1100px e 360px,
  sem estouro horizontal e sem erro no console.

## Passos

1. **Base visual**: `index.css` do roadpath, `Layout` com a barra nova, `button-styles.ts`, `Notice`, `Avatar`; tirar
   o seletor de tema, `theme.ts` e o script de tema do `index.html`. Teste: typecheck, testes atuais.
2. **Telas**: Home, Início, Convites, Turma, Roteiro, trilha do aluno, painel, leitura das etapas, guias do mentor e
   login, uma por vez, trocando `var(--token)` pelas classes do roadpath. Teste: testes das telas.
3. **Estudos**: copiar `ui.jsx`, `icons.jsx`, `dsa/` e as 12 pastas; `allowJs`; ícones no lugar de ◀ ▶ e 📌.
   Teste: os testes de lógica e de render dos estudos.
4. **Páginas de estudo**: `EstudosPage` e `EstudoPage` (paginada, cabeçalho fixo, vídeo, concluído no navegador);
   rotas em `App.tsx`; apagar as lições antigas. Teste: spec novo das telas de estudo.
5. **Docs**: `CLAUDE.md` (regra visual nova), `progresso.md`, nota no plano das lições antigas dizendo que foi
   substituído.
6. **Verificação**: typecheck, lint, build, todos os testes, varredura no navegador; `/revisar` antes do commit.

Critério de pronto: nenhuma `var(--` sobrando em `src/`, nenhuma tela com estouro horizontal em 360px, os 12 estudos
abrindo em `/aprender`, e todos os comandos acima limpos.
