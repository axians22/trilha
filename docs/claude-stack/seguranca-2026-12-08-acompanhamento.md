# Segurança: acompanhamento (revisão focada na mudança)

- Aluno só lê e grava o próprio progresso: o id vem da sessão (testado com dois alunos).
- Rotas de turma, alunos, datas e presença são `@MentorOnly` (aluno recebe 403, testado).
- Entradas validadas com zod; entregas exibidas como texto pelo React; link só para `https://`, com
  `rel="noopener noreferrer"`. Um link entregue continua sendo conteúdo de terceiro: o mentor deve olhar o endereço.
- PUT passa pela checagem de Origin.
- Baixo: sem limite de frequência nas entregas (só contas convidadas, uma linha por etapa).
