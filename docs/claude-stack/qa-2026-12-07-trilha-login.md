# QA 2026-12-07: login da Trilha (fase 1)

Plano: `plano-2026-12-07-trilha-login.md`.

## Suítes
- `trilha/backend`: unidade 26 de 26 (estado do OAuth, regras dos provedores, foto, AccessPolicy, ambiente, filtro de erros);
  integração 11 de 11 no banco `trilha_test` (Google falso, GitHub falso em HTTP local); typecheck, lint e build ok.
- `trilha/frontend`: 26 de 26; typecheck e lint ok.

## App em localhost (API 3350 real, front 5190, banco `trilha`)
- `GET /api/health` 200; `/api/auth/config` sem provedores (o `.env` local não tem credenciais).
- `GET /api/me` sem cookie 401; com uma sessão criada no banco, 200 pelo proxy do Vite.
- `POST /api/auth/logout` sem Origin: 403. `GET /api/auth/github/start` sem credencial: 303 para
  `/?signin_error=not_configured&provider=github`.
- Navegador (claro 1280, escuro 390): `/` mostra a apresentação e "login não disponível neste servidor";
  `?signin_error=...` mostra o aviso e tira os dois parâmetros do endereço (outros ficam); `/inicio` sem sessão
  volta para `/`; com sessão, `/` vai para `/inicio` com "Olá, Ana", Aluno e Sair; "Sair" volta para `/`, apaga o
  cookie e a sessão antiga dá 401 na API. Sem rolagem lateral e sem erro no console.

## Bugs
- Texto: a página dizia que cada etapa abre quando a anterior termina, o contrário do pedido do dono no mockup
  ("liberar todas as etapas"). Corrigido no front (frontend-senior) e nos testes.

## Não testado
- Login real com Google, Microsoft, GitHub e LinkedIn: faltam as credenciais (client id e secret) e as origens
  cadastradas nos provedores.
