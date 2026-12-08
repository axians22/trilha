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
