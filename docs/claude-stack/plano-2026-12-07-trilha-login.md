# Plano 2026-12-07: site da Trilha, fase 1 (login)

Pedido do dono: "vamos criar o site da trilha, primeiro a parte do login que vai ser igual a do scallex e depois vamos
criar o resto, crie uma pasta trilha". A Trilha é a mentoria de entrevistas, um site parceiro do Scalex. O desenho
das telas está no mockup "Trilha mockup" (artifact 9f9fcc8a-254f-48e0-8282-d045a2b901d4).

## O que já existe no Scalex (copiado, não importado)
- `backend/src/auth/`: guard global fechado por padrão, sessão opaca (token aleatório no cookie, só o sha256 no
  banco), login Google (ID token verificado com `google-auth-library`) e Microsoft, GitHub e LinkedIn
  (`auth/oauth/`: cookie de tentativa selado com AES-GCM, state, PKCE, nonce, e-mail só verificado).
- `frontend/src/auth/`: `SignInOptions` (botão do Google e "Continue with ..."), `GoogleSignIn`, `AuthContext`.

## Decisões

| Ponto | Decisão | Por quê |
|---|---|---|
| Onde | Aplicação separada em `git-repo/trilha` (repositório próprio): `backend` (NestJS) e `frontend` (React + Tailwind + Vite) | O dono: "trilha tem que estar fora daqui, vai ser outra aplicacao"; mesma pilha do Scalex |
| Código | Cópia enxuta dos arquivos de login do Scalex, sem dependência entre os dois projetos | Cada site evolui e sobe sozinho; um não quebra o outro |
| O que sai da cópia | Features, Settings, painel de credenciais no Admin, `app_secrets`, país por IP, LinkedIn do perfil | Não existem na Trilha. Credenciais só por variável de ambiente; duração da sessão por `SESSION_DAYS` (30) |
| Banco | Postgres próprio no `docker-compose.yaml` da Trilha (porta 5435), bancos `trilha` e `trilha_test` | Outra aplicação: não depende do Scalex nem para rodar |
| Contas | Separadas das do Scalex. O mesmo Google client id pode ser usado, com a origem da Trilha cadastrada | O mais simples agora; uma conta única entre os dois sites fica para depois, se o dono quiser |
| Papéis | `student` (padrão) e `mentor`, este por `MENTOR_EMAILS` | O mockup tem a visão do aluno e a do mentor |
| Quem entra | `ALLOWED_EMAILS` (com `*` para todos) e `MENTOR_EMAILS`, como no Scalex | Mesma regra; na mentoria paga dá para liberar só os alunos |
| Cookies | `trilha_session` / `__Host-trilha_session` e `trilha_oauth` / `__Host-trilha_oauth`; chave do estado por HKDF com `trilha/oauth-state/v1` | Nada se mistura com os cookies do Scalex |
| Portas | API 3350, front 5190 | Livres; o Scalex usa 3333, 3334 e 5180, e outro projeto local usa 3340 |
| Língua | Interface em português, como o mockup | Os alunos são brasileiros; o mockup aprovado é em português. Exceção à regra do Scalex (interface em inglês), que vale para o Scalex |
| Visual | Paleta "gelo e tinta" do mockup (gelo #dff1f7, tinta #06222e, rosa #ff2e7e), Space Grotesk + Inter, tema claro e escuro por token CSS | Igual ao mockup |
| Telas da fase 1 | `/` com a apresentação curta e as opções de login; `/inicio` só para quem entrou, com "Olá, nome", papel e Sair | O resto vem nas próximas fases |

## Arquitetura

```
trilha/frontend (5190)                     trilha/backend (3350)                 Postgres (5435, banco trilha)
  /  -> SignInOptions                        AuthGuard global (Origin + sessão)
     Google -> POST /api/auth/google  ---->  AuthController -> GoogleTokenVerifier
     GitHub -> GET /api/auth/github/start -> OAuthController -> OAuthService ---> users, sessions,
                <- 303 /inicio (cookie)                                           user_identities
  /inicio -> GET /api/me                     MeController
          -> POST /api/auth/logout
```

Modelos: `User` (id, email, name, avatarUrl, role, blockedAt, createdAt, lastLoginAt), `Session`, `UserIdentity`,
iguais aos do Scalex sem os campos que a Trilha não usa.

## Estados do login
`carregando config -> opções -> (Google: token -> sessão) | (provedor: sai da página -> callback -> sessão ou
?signin_error=<código>) -> /inicio`. Sessão vencida: `GET /api/me` dá 401 e a tela volta para `/`.

## Casos de borda
- Nenhum provedor configurado: a tela diz que o login não está configurado.
- Cancelou no provedor, cookie de tentativa vencido, state errado: volta com `?signin_error=` e a mensagem certa.
- E-mail não verificado, conta bloqueada, e-mail fora da lista: recusado, com a mensagem.
- Duas abas: cada tentativa tem o seu cookie; a última vence, a outra volta com "expired".
- Google fora do ar: 503 com mensagem de tentar de novo.

## Listas
Nenhuma lista nesta fase.

## Segurança
As 11 regras do `plano-2026-11-08-login-social.md` continuam valendo na cópia. Além delas: `ENCRYPTION_KEY` própria
da Trilha; `APP_ORIGINS` só com as origens da Trilha; `/seguranca` no fim, por ser autenticação.

## Testes

| Onde | O quê |
|---|---|
| unidade (backend) | `oauth-state` (selar, adulterar, vencer, provedor trocado, returnTo), `providers` (regras de e-mail), `AccessPolicy` (lista, mentor, bloqueio) |
| integração (backend, banco `trilha_test`) | Google com verificador falso cria conta e sessão; `/api/me` com e sem cookie; logout; POST sem Origin recusado; GitHub com provedor falso em HTTP local liga pela conta do mesmo e-mail |
| front | `SignInOptions` com e sem provedores; mensagem do `signin_error`; `/inicio` sem sessão volta para `/` |
| tela | `/` e `/inicio` em claro e escuro, 1280 e 390px |

## Passos
1. `trilha/backend`: package.json com as mesmas versões do Scalex, Prisma (schema e migração inicial), config por env
   (zod), erros, guard, auth, oauth, `/api/me`, `/api/health`.
2. Testes do backend (unidade e integração).
3. `trilha/frontend` (agente frontend-senior): Vite, Tailwind, tokens do mockup, `/` e `/inicio`, testes.
4. `trilha/README.md` e `.env.example`: como rodar e configurar os provedores (endereços de retorno).
5. `/testar`, `/seguranca`, `/revisar`; `progresso.md`.

## Pronto quando
- Com o verificador falso e o provedor falso, o login entra, cria a sessão e `/inicio` mostra o nome.
- State errado, cookie ausente, e-mail não verificado, conta bloqueada e fora da lista são recusados.
- Suítes do backend e do front verdes; `/seguranca` sem achado alto.

## Migração e volta
Banco novo, sem tocar no do Scalex. Voltar é apagar a pasta da Trilha e o volume `trilha_pgdata`.

## Notas

| Seção | Nota | O que falta para 10 |
|---|---|---|
| Arquitetura | 9 | Conta única entre Scalex e Trilha, se o dono quiser |
| Casos de borda | 9 | — |
| Segurança | 9 | Rever na fase de deploy (nginx, CSP, HTTPS) |
| Testes | 8 | Ponta a ponta com o Google real só com credencial de verdade |
