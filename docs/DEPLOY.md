# Publicar no Coolify

1. **Recurso novo:** repositório `axians22/trilha`, branch `main`, Build Pack "Docker Compose", arquivo
   `/docker-compose.prod.yaml`.
2. **Domínio:** só no serviço `web` (porta 80), com `https`. `api` e `db` sem domínio.
3. **Variáveis de ambiente:**

| Variável | Valor |
|---|---|
| `POSTGRES_PASSWORD` | `openssl rand -hex 32` (só letras e números, porque vai numa URL) |
| `ENCRYPTION_KEY` | `openssl rand -base64 32` |
| `APP_ORIGINS` | `https://seu-dominio`, sem barra no fim |
| `MENTOR_EMAILS` | e-mail do administrador |
| `GOOGLE_CLIENT_ID` | pelo menos um provedor de login é necessário |

   Opcionais: `MICROSOFT_*`, `GITHUB_*`, `LINKEDIN_*` (id e segredo), `SESSION_DAYS`, `LOG_LEVEL`. Deixe
   `ALLOWED_EMAILS` vazio para entrarem só os convidados.
4. **Provedor de login:** no Google, adicione o domínio nas origens JavaScript autorizadas. Nos outros, o retorno é
   `https://seu-dominio/api/auth/<provedor>/callback`.
5. **Deploy.** As migrações rodam sozinhas. Confira `https://seu-dominio/api/health`.
6. **Backup:** os dados ficam no volume `trilha_pgdata`. Configure uma cópia periódica
   (`pg_dump -U trilha trilha` no serviço `db`).

O modo sem login (`AUTH_DISABLED`) não existe em produção.
