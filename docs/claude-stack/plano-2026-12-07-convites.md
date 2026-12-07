# Plano: convites pelo site

Só entra quem foi convidado. O mentor cadastra os e-mails numa tela; o convite em si é uma mensagem copiada e
enviada por ele no LinkedIn (o site não envia e-mail).

```
/convites (mentor) -> GET|POST|DELETE /api/invitations (@MentorOnly) -> tabela invitations
login e AuthGuard  -> AccessPolicy.isAllowed = mentor | ALLOWED_EMAILS | invitations
```

- Dados: `invitations(email PK, em minúsculas; created_at)`. Migração só cria a tabela; rollback é `DROP TABLE`.
- `isAllowed` passa a ser assíncrono (Google, OAuth e guard). Remover o convite corta o acesso no pedido seguinte.
- Entrada: de 1 a 100 e-mails por vez, validados; repetidos são ignorados. Lista paginada no servidor.
- Segurança: rotas só para mentor, checagem de Origin já existente.
- `ALLOWED_EMAILS` continua opcional; para valer só o convite, fica vazio.
- Testes: integração (permissão, convidar, entrar, remover, paginação) e tela (adicionar, remover).
- Pronto quando: convidado entra, não convidado não entra, removido perde o acesso, sem editar arquivo.
