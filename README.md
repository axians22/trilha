# Trilha - 1

Site da mentoria de entrevistas, parceiro do Scalex. Aplicação separada, com repositório e banco próprios. Tem convites, acompanhamento das etapas e login igual ao do Scalex (Google, Microsoft,
GitHub e LinkedIn, sessão opaca em cookie). Plano: `docs/claude-stack/plano-2026-12-07-trilha-login.md`.

- `backend/`: API NestJS na porta 3350, banco `trilha` no Postgres do `docker-compose.yaml` (porta 5435).
- `frontend/`: React + Tailwind na porta 5190; o Vite repassa `/api` para a 3350.

## Rodar em desenvolvimento - 1

Precisa de Git, Docker (com o `docker compose`) e Node 24.15 ou mais novo (`nvm use` lê o `.nvmrc`).

Numa máquina nova:

```bash
git clone <repo> && cd trilha
nvm install && nvm use
./dev.sh                           # cria o backend/.env, sobe banco, migrações, API (3350) e site (5190)
```

Em desenvolvimento não há login: o `backend/.env` vem com `AUTH_DISABLED=true` e todo acesso entra como
`dev@exemplo.com`, que é mentor. Para ver a tela do aluno, troque o `DEV_USER_EMAIL` por um e-mail de
`ALLOWED_EMAILS`; para testar o login de verdade, `AUTH_DISABLED=false` e um provedor (abaixo). O banco de cada
máquina começa vazio: convites e dados não vão junto.

Passo a passo, sem o `dev.sh`:

```bash
nvm use                            # Node 24
docker compose up -d db            # na raiz da trilha: o Postgres da Trilha (porta 5435)

cd backend
cp .env.example .env               # preencha ENCRYPTION_KEY (openssl rand -base64 32)
npm install
npx prisma migrate deploy
npm run start:dev                  # gera o cliente do Prisma e sobe a API na 3350

cd ../frontend
npm install
npm run dev                        # http://localhost:5190
```

## Provedores de login

Só para produção ou para testar o login (`AUTH_DISABLED=false`). Cada provedor só aparece na tela quando as duas variáveis dele estão preenchidas no `.env`.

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
