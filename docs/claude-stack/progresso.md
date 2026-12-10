# Progresso da Trilha

## 2026-12-07: site da Trilha, fase 1, o login (pedido do dono)
- **Pedido:** "vamos criar o site da trilha, primeiro a parte do login que vai ser igual a do scallex [...] crie uma
  pasta trilha". Plano: `plano-2026-12-07-trilha-login.md`.
- **Onde:** começou numa pasta dentro do Scalex; a pedido do dono ("trilha tem que estar fora daqui, vai ser outra
  aplicacao") virou uma aplicação separada em `git-repo/trilha`, com repositório git e Postgres próprios (porta 5435).
  API na 3350, site na 5190.
- **Decisões:**
  - O login é uma cópia enxuta do Scalex, sem importar nada dele: Google, Microsoft, GitHub e LinkedIn, sessão opaca
    e guard fechado por padrão.
  - Credenciais dos provedores só por variável de ambiente (sem painel no Admin). Sessão por `SESSION_DAYS`.
  - Contas separadas das do Scalex. Papéis aluno e mentor (`MENTOR_EMAILS`).
  - Interface em português, como o mockup aprovado; é uma exceção à regra do Scalex, que continua em inglês.
  - A porta 3340 do plano estava ocupada por outro projeto local; a API ficou na 3350.
- **Revisão:** o filtro de erros transformava um 5xx proposital (o 503 do `/api/health` com o banco fora) em 500;
  corrigido, com teste. Ponto aceito: se a API estiver fora quando a página abre, ela mostra a tela de login.
- **Testes:** backend unidade 26 e integração 11; frontend 26; app em localhost (QA em
  `qa-2026-12-07-trilha-login.md`, segurança em `seguranca-2026-12-07-trilha-login.md`).
- **Falta para o login real:** client id do Google com `http://localhost:5190` nas origens e, se quiser, as
  credenciais de Microsoft, GitHub e LinkedIn no `trilha/backend/.env`.

## Cores mais confortáveis

- Paleta suavizada a pedido: fundos sem branco puro, tema escuro menos profundo, rosa menos saturado. Texto continua
  com contraste de pelo menos 4,5:1 nos pares conferidos, nos dois temas. Alterados `index.css`, favicon e `CLAUDE.md`.
- Tema à escolha (Sistema, Claro, Escuro) num seletor no cabeçalho, salvo no navegador (`localStorage`), sem backend.
- Destaque trocado de rosa para azul-petróleo (#6fb3b8), a pedido.

## Convites pelo site

- Tela `/convites` (mentor), tabela `invitations`. Plano em `plano-2026-12-07-convites.md`.
- No `.env` local: `ALLOWED_EMAILS` esvaziado e `MENTOR_EMAILS` preenchido com o e-mail do dono do projeto.
- Local sem login: `AUTH_DISABLED=true` no `.env`, entrando como o dono do projeto (mentor). Ignorado em produção.

## Produção no Coolify

- `docker-compose.prod.yaml`, Dockerfiles e nginx (cabeçalhos e limite no login), no molde do Scalex. Passos em
  `docs/DEPLOY.md`.

## Acompanhamento (2026-12-08)

- Aluno vê as 7 etapas e entrega a tarefa; mentor define datas e tarefas, marca presença e lê entregas.
- Decisões: uma turma só; sem upload; a etapa de RH conclui só com a entrega (não tem encontro).

## Telas iguais ao mockup (2026-12-08)

- Aluno e mentor seguem o "Trilha mockup", com a paleta nova. Entrega com lista da tarefa e link; quiz; nota na régua e
  feedback; link da chamada e arquivo de agenda.
- Fora: "Remarcar" e "Mandar lembrete" (precisariam de agendamento e de envio de mensagens).

## Etapa de currículo e LinkedIn

- Nova etapa -1, antes do RH, no ritmo do aluno: dicas, lista, link e retorno do mentor. Sem migração.
- Os textos das dicas foram escritos pelo assistente: revisar.

## Roteiro do mentor

- Os textos completos de currículo/LinkedIn, RH e histórias saíram da trilha do aluno para `/roteiro` (mentor), com um
  "como conduzir" por tema. O aluno vê só o básico. Sem backend: o material vai no código do site, não é sigiloso.
- Os passos de "como conduzir" e os resumos do aluno foram escritos pelo assistente: revisar.

## Lições animadas de DSA (2026-12-09)

- Plano em `plano-2026-12-09-licoes-animadas.md`. Só frontend: `/aprender` (os 12 temas) e `/aprender/dois-ponteiros`
  (primeira lição). Motor em `lib/lessons/` (o algoritmo gera os passos, a tela reproduz).
- Código em Python, Java, JavaScript e C++, à escolha do aluno (guardada no navegador); mesma linha destacada nas quatro.
- Decisão: as lições ficam dentro do app com login. Abrir para visitante sem login depende da mudança de acesso e da
  lista de espera (fora deste passo).
- Links: botão no encontro 2 do aluno e "Lições animadas" no início do mentor. `/aprender` com noindex no nginx.
- As 12 lições estão prontas: Big O (inverter), Hash, Dois ponteiros, Janela deslizante, Pilha, Busca binária, Lista
  ligada, Árvores (DFS e BFS), Grafos (BFS e DFS), Heap, Backtracking e Programação dinâmica. Cada uma é um gravador de
  passos + uma visualização + o código nas 4 linguagens (`lib/lessons/`, `components/lessons/definitions.tsx`).
- Testes: o gravador de cada lição, e uma checagem que roda todas as lições, todas as entradas de escolha (DFS/BFS,
  nó inicial) e as 4 linguagens, exigindo uma linha marcada para cada passo.
- Os textos, exemplos e o código das 4 linguagens foram escritos pelo assistente e não foram compilados nem rodados
  (só conferidos pelo modelo): revisar, principalmente Java, C++ e a heap em JavaScript (`MinHeap` é suposta).

## Visual do roadpath e estudos de DSA (2026-12-09)

- Plano em `plano-2026-12-09-visual-roadpath-e-dsa.md`. Decisões do dono: o Trilha inteiro com o visual do roadpath,
  feito do zero; só tema claro (saíram o seletor de tema, `lib/theme.ts` e o modo escuro); as lições de `/aprender`
  da sessão anterior foram apagadas e substituídas pelos 12 estudos de DSA do roadpath; o roadpath não muda.
- Decisões minhas: conteúdo dos estudos em inglês (como no roadpath) com a moldura em português; o "Concluir" de cada
  tópico fica no navegador (`lib/estudos-progresso.ts`), sem backend; os estudos ficam em JS (`allowJs`, sem
  `checkJs`); ▶ e ◀ viraram ícones SVG (`estudos/glyphs.jsx`); coluna `max-w-3xl`, e `wide` nas telas com tabela.
- CSP do nginx: entrou `frame-src https://www.youtube-nocookie.com` (vídeo de cada estudo); saíram as fontes do Google.
- Os estudos (texto, animações, código e laboratório) foram escritos pelo assistente: revisar o conteúdo.
- Ajustes da cópia para o lint do Trilha (`--deny-warnings`): `toSorted`/`toReversed`, `Array.from` no lugar de
  `new Array().fill()` só no código que roda (o código mostrado nas animações continua igual ao do roadpath), funções
  movidas para o escopo do módulo, `key` com o `Measure` do laboratório de Big O. Nos testes dos estudos, cinco
  regras do oxlint ficam desligadas (`.oxlintrc.json`).
- As páginas de `/aprender` carregam sob demanda (`lazy`): os estudos são ~470 kB e não pesam no resto do site.
- Conferido no navegador (1100 e 360 px, todos os tópicos dos 12 estudos, animações até o fim): nenhuma página
  estoura a largura e não há erro no console. No celular o `code` dentro do texto quebra linha (`sm:whitespace-nowrap`);
  o cabeçalho fixo do tópico fica em `top-[57px]`, a altura da barra do Trilha.

## Aluno e mentor com o visual do commit c70a1f8, só tema claro (2026-12-10)
- Pedido do dono: as áreas do aluno e do mentor iguais às páginas salvas do site no ar (commit `c70a1f8`, tema
  Claro). Voltaram do commit: `index.css` (tokens "gelo e tinta", Inter e Space Grotesk), `Layout`, `StudentTrail`,
  `StudentPanel`, `TrailSteps`, `StageReading`, `TurmaPage`, `InicioPage`, `HomePage`, `ConvitesPage`, `ui/` e
  `index.html` (fontes do Google, liberadas de novo na CSP).
- Só tema claro: `color-scheme: light` fixo (o `light-dark()` pega sempre o primeiro valor), sem seletor de tema.
  O botão do Google segue sempre `outline`.
- Ficaram: os 12 estudos em `/aprender` (com a busca) e o roteiro do mentor em `/roteiro`, com links no cabeçalho
  ("Aprender" para todos, "Roteiro" para mentores). A paleta do Tailwind continua ligada só porque os estudos usam.
- Saiu o nó "Início" da trilha do aluno (não está nas páginas enviadas). Cópia do estado anterior em
  `/tmp/claude-1000/s/741631067541/scratchpad/antes/`.
- Verificado: lint, tipos, 203 testes, build e o navegador (aluno, mentor e /aprender sem erros).
- Voltou o nó "Início" no topo da trilha do aluno (os guias de currículo, RH e histórias, abertos a todos), agora no
  visual do commit. Teste novo em `Trail.spec.tsx`.
- A lista de etapas do aluno ficou passo a passo, como o "Como funciona" da página inicial: bolinha, nome e uma linha
  embaixo (CV, RH e etapas concluídas em verde-azulado; encontros em cinza, com a data quando houver). A etapa aberta
  fica com fundo e contorno.

## Todo o visual igual ao do roadpath, com a estrutura do commit (2026-12-10)
- Pedido do dono: o estilo da aplicação inteira como o do roadpath, mantendo o que foi montado (trilha passo a passo,
  "Início", turma do mentor, convites, login). Decisão mais simples: as telas já pintam tudo pelos tokens de
  `index.css`, então os tokens passaram a ter os valores do roadpath (branco, slate, índigo-600), sem mexer na estrutura.
- Fonte do sistema (saíram Inter, Space Grotesk e o Google Fonts; CSP de volta a `font-src 'self'`). Títulos em
  negrito, como no roadpath.
- Cabeçalho do roadpath: branco, fixo no topo, com fundo translúcido; "Trilha" em índigo; links Início, Aprender e
  (mentores) Roteiro; Sair como botão fantasma. Tem 57px: a barra fixa dos estudos fica logo abaixo.
- Cantos `rounded-xl`/`rounded-lg` e sombra leve nos painéis; campos com a classe `.field`.
- O bloco "Próximo passo" do aluno deixou de ser escuro: fundo índigo claro, botão índigo e o secundário branco.
- Verificado: lint, tipos, 204 testes, build e o navegador (entrada, aluno, turma, convites, /aprender e um estudo).

## Ícones nas etapas e conta no cabeçalho (2026-12-10)
- Cada etapa da trilha tem um ícone no traço dos ícones do roadpath (`components/StageIcons.tsx`, 48×48, cores com
  contorno slate), na moldura redonda branca da lista de estudos: Início, currículo, RH, diagnóstico, código, histórias,
  system design, mock com IA e candidatura. Etapa concluída: ✓ verde; etapa aberta: moldura índigo. Vale para a trilha
  do aluno e para o "Como funciona" da entrada. O número da etapa continua na linha de baixo ("Encontro 1, …").
- A bola do perfil saiu da página do aluno e foi para o cabeçalho (`components/AccountMenu.tsx`): visitante vê
  "Entrar"; quem entrou vê o avatar, que abre um menu com nome, e-mail, papel, "Ver perfil" e "Sair" (fecha com Esc ou
  clique fora). Página nova `/perfil` com nome, e-mail e papel (o nome e a foto vêm do provedor de login).
- O "Olá, nome" do aluno ficou só para leitor de tela. Testes de sair e de perfil atualizados em `App.spec.tsx`.

## 2026-12-10: rodar num clone novo, em outra máquina

- Num clone limpo o backend não compilava: `src/generated` (cliente do Prisma 7) fica fora do git e nem
  `npm install` nem `prisma migrate deploy` o geram. Agora `npm run start:dev` roda `prisma generate` antes
  (`prestart:dev`). Ficou fora do `postinstall` porque o Dockerfile roda `npm ci` antes de copiar o schema.
- `.nvmrc` (Node 24); o README sem o caminho do Node desta máquina, com os requisitos, o atalho `./dev.sh` e o
  login sem provedor (`AUTH_DISABLED`). O `dev.sh` avisa quando falta o `backend/.env`.
- `.gitignore` ignora `.env.*` (exceto `.env.example`), para um `.env.prod` não entrar no commit.
- Teste: clone limpo, `prestart:dev` e `tsc` ok no backend; `tsc` e `vite build` ok no frontend.
- Sem login em desenvolvimento: o `.env.example` vem com `AUTH_DISABLED=true` e `DEV_USER_EMAIL=dev@exemplo.com`,
  que também está em `MENTOR_EMAILS` (o guard exige que o e-mail seja permitido). Produção ignora o
  `AUTH_DISABLED`. Na primeira vez, o `dev.sh` cria o `backend/.env` a partir do modelo, com uma `ENCRYPTION_KEY`
  nova (gerada pelo Node, que também existe no Mac) e permissão 600. Teste no `env.spec.ts` garante que o modelo
  sobe sem login, como mentor.
