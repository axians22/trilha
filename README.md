# Trilha

Site da mentoria de entrevistas, parceiro do Scalex. Aplicação separada, com repositório e banco próprios. Tem convites, acompanhamento das etapas e login igual ao do Scalex (Google, Microsoft,
GitHub e LinkedIn, sessão opaca em cookie). Plano: `docs/claude-stack/plano-2026-12-07-trilha-login.md`.

- `backend/`: API NestJS na porta 3350, banco `trilha` no Postgres do `docker-compose.yaml` (porta 5435).
- `frontend/`: React + Tailwind na porta 5190; o Vite repassa `/api` para a 3350.

## Rodar em desenvolvimento - 1

```bash
export PATH=/home/vieiralucas/.nvm/versions/node/v24.22.1/bin:$PATH
docker compose up -d db            # na raiz da trilha: o Postgres da Trilha (porta 5435)

cd backend
cp .env.example .env               # preencha ENCRYPTION_KEY (openssl rand -base64 32) e os provedores
npm install
npx prisma migrate deploy
npm run start:dev

cd ../frontend
npm install
npm run dev                        # http://localhost:5190
```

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
