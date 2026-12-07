# Segurança: convites (2026-12-07)

```
navegador -> [Origin + sessão + MentorOnly] -> /api/invitations -> invitations
login (Google/OAuth) e AuthGuard -> isAllowed(e-mail verificado)
```

Nenhum achado crítico, alto ou médio na mudança.

- Elevação de privilégio: rotas com `@MentorOnly` na classe; aluno recebe 403 (testado nas três).
- CSRF: POST e DELETE passam pela checagem de Origin.
- Injeção: e-mails validados com zod, consultas pelo Prisma, lista renderizada pelo React.
- Controle de acesso: as três chamadas de `isAllowed` usam `await`; remover o convite corta o acesso no pedido seguinte.

Observações (baixas): o e-mail vai no caminho do DELETE e pode aparecer em log de proxy em produção; não há registro de
quem convidou ou removeu.

Não coberto: o restante da aplicação, dependências e configuração de produção.
