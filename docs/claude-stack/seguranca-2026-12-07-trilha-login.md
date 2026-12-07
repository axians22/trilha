# Segurança 2026-12-07: login da Trilha

Escopo: só `trilha/` (backend e frontend da fase 1). Plano: `plano-2026-12-07-trilha-login.md`.

## Modelo

```
Navegador (5190) --/api--> API Trilha (3350) --> Postgres (banco trilha)
   |                           |--> Google (certificados do ID token)
   |                           |--> Microsoft / GitHub / LinkedIn (token e perfil, endpoints fixos, HTTPS)
   '--> fonts.googleapis.com (fontes)
```
Dados sensíveis: e-mail, nome e foto; o token da sessão (só o sha256 no banco); o client secret de cada provedor
(só no `.env`); a `ENCRYPTION_KEY` (chave do cookie de tentativa).

## STRIDE
- **Falsificação:** ID token do Google verificado pela biblioteca (assinatura, audiência, prazo, e-mail verificado);
  nos outros provedores, state em tempo constante, PKCE (Microsoft, GitHub), nonce, e-mail só verificado, regra
  "nOAuth" da Microsoft. Copiado do Scalex sem mudança de lógica; os testes de unidade do Scalex vieram junto.
- **Adulteração:** cookie de tentativa com AES-256-GCM e o provedor como AAD; `returnTo` só caminho relativo
  (teste com `//evil.example`).
- **Vazamento:** nenhum token, código ou e-mail vai para o log; `.env` ignorado pelo git (conferido com
  `git check-ignore`); `/api/me` só devolve a própria conta.
- **Negação de serviço:** corpo JSON limitado a 64 kB; respostas dos provedores limitadas a 64 kB com 10 s de prazo.
- **Elevação:** papel de mentor só por `MENTOR_EMAILS`, relido a cada pedido; guard fechado por padrão; POST sem
  Origin permitida é recusado (teste).

## Achados

| Gravidade | Achado | Situação |
|---|---|---|
| Baixo | O filtro de erros logava a pilha de erros do driver do banco (`DriverAdapterError`), cuja mensagem pode citar um e-mail | Corrigido: sem pilha para erros de Prisma, driver ou banco (`trilha/backend/src/common/errors.ts`) |
| Baixo | Sem cabeçalhos de segurança (CSP, HSTS, frame-ancestors) e sem limite de tentativas no login | Fica para a fase de deploy: no Scalex isso mora no nginx; a Trilha ainda não tem nginx |
| Info | O `index.html` carrega as fontes do Google Fonts: o navegador do visitante fala com o Google | Aceito nesta fase; pode virar fonte local no deploy |

## Segredos no histórico
A pasta `trilha/` ainda não foi commitada; o `.env` local está fora do git.

## Não coberto
- `npm audit` (consulta a internet): não rodado. As versões são as mesmas, fixadas, do Scalex.
- Login real com os provedores: sem credenciais locais; coberto por testes com Google falso e GitHub falso.
