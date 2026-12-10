# Trilha - 1

Site da mentoria de entrevistas, parceiro do Scalex. Aplicação separada, com repositório e banco próprios. Tem convites, acompanhamento das etapas e login igual ao do Scalex (Google, Microsoft,
GitHub e LinkedIn, sessão opaca em cookie). Plano: `docs/claude-stack/plano-2026-12-07-trilha-login.md`.

- `backend/`: API NestJS na porta 3350, banco `trilha` no Postgres do `docker-compose.yaml` (porta 5435).
- `frontend/`: React + Tailwind na porta 5190; o Vite repassa `/api` para a 3350.

## Rodar em desenvolvimento - 1

Precisa de Git, Docker (com o `docker compose`) e Node 24.15 ou mais novo (`nvm use` lê o `.nvmrc`).

Atalho, numa máquina nova:

```bash
git clone <repo> && cd trilha
cp backend/.env.example backend/.env   # preencha ENCRYPTION_KEY, MENTOR_EMAILS e o login (ver abaixo)
nvm install && nvm use
./dev.sh                               # banco, migrações, API (3350) e site (5190)
```

O banco de cada máquina começa vazio: convites e dados não vão junto. Passo a passo, sem o `dev.sh`:

```bash
nvm use                            # Node 24
docker compose up -d db            # na raiz da trilha: o Postgres da Trilha (porta 5435)

cd backend
cp .env.example .env               # ENCRYPTION_KEY (openssl rand -base64 32), MENTOR_EMAILS e os provedores
npm install
npx prisma migrate deploy
npm run start:dev                  # gera o cliente do Prisma e sobe a API na 3350

cd ../frontend
npm install
npm run dev                        # http://localhost:5190
```

Sem provedor de login configurado, dá para entrar direto: no `backend/.env`, `AUTH_DISABLED=true` e
`DEV_USER_EMAIL` com um e-mail que esteja em `MENTOR_EMAILS` (mentor) ou em `ALLOWED_EMAILS` (aluno).

## Provedores de login

Cada provedor só aparece na tela quando as duas variáveis dele estão preenchidas no `.env`.

| Provedor | Variáveis | Onde cadastrar o retorno |
|---|---|---|
| Google | `GOOGLE_CLIENT_ID` | Origem JavaScript autorizada: `http://localhost:5190` (e o domínio da Trilha em produção). Pode ser o mesmo client id do Scalex |
| Microsoft | `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | `<origem>/api/auth/microsoft/callback` |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `<origem>/api/auth/github/callback` |
| LinkedIn | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | `<origem>/api/auth/linkedin/callback` |

Quem entra: quem um mentor convidou na tela `/convites`, os mentores (`MENTOR_EMAILS`) e, se preenchido,
`ALLOWED_EMAILS` (lista, ou `*` para todos).

## Testes

```bash
cd backend && npm test        # unidade + integração (banco trilha_test, criado sozinho)
cd frontend && npm test
```

Produção (Coolify): `docs/DEPLOY.md`.
