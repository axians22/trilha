# Plano: acompanhamento da trilha

7 etapas fixas (0 = entrevista de RH, 1 a 6 = encontros), uma turma só, sem upload.

```
aluno  /inicio      -> GET /api/trail, PUT /api/trail/:etapa/submission
mentor /turma       -> GET /api/trail, PUT /api/stages/:etapa, GET /api/students (paginado)
mentor /turma/:id   -> GET /api/students/:id, PUT /api/students/:id/stages/:etapa/attendance
```

- Dados: `stages(number, meeting_at, task)` e `progress(user_id, stage, attended, submission, submitted_at)`.
  Os títulos ficam no front. Rollback: apagar as duas tabelas.
- Concluída = presença e entrega. A etapa de RH não tem encontro: conclui só com a entrega.
- A entrega pode ser reenviada. Texto de 1 a 5000 caracteres, mostrado como texto (link só se for um `https://`).
- Segurança: o aluno só lê e grava o próprio progresso (id vem da sessão); o resto é `@MentorOnly`.
- Alunos = contas que já entraram e não são mentoras.
- Testes: integração (permissão, isolamento entre alunos, conclusão, validação, paginação) e telas.
