# Trilha: convenções do projeto

Site da mentoria de entrevistas (currículo e LinkedIn, RH e seis encontros ao vivo), parceiro do Scalex, mas uma aplicação separada:
repositório, banco e deploy próprios. Backend NestJS (`backend/`), frontend React + Tailwind (`frontend/`), Postgres
do `docker-compose.yaml` (porta 5435). Documentação em `docs/claude-stack/` (planos, QA, segurança, progresso).

## Frontend
- Interface em **português**. Documentação em português.
- Visual do mockup "Trilha mockup": gelo #e9eff0, tinta #172228, azul-petróleo #6fb3b8 (sem rosa) (suavizados para conforto visual); Space Grotesk + Inter; tema claro e
  escuro; cor só por token CSS (`frontend/src/index.css`).
- Sem emojis na interface. Ícones são SVG de `frontend/src/components/ui/icons.tsx`.
- Todas as etapas da trilha ficam abertas desde o início; uma etapa conta como concluída com presença e tarefa
  entregue.

## Login
Cópia enxuta do login do Scalex (Google, Microsoft, GitHub, LinkedIn; sessão opaca em cookie; guard fechado por
padrão). Nada é importado do Scalex. Mudanças de segurança feitas lá devem ser trazidas para cá.

## Skills do claude-stack (usar sempre, pela ferramenta Skill)
- Bug com causa não óbvia: `/investigar`. Funcionalidade nova: `/plano`. Depois de implementar: `/testar`.
- Antes de commitar: `/revisar`. Autenticação, dados pessoais, upload ou integração externa: `/seguranca`.
- Commit: `/entregar`.

## Regras gerais
- Não pedir permissão durante o desenvolvimento: decidir pela opção mais simples, registrar em
  `docs/claude-stack/progresso.md` e contar no resumo.
- Commits sem assinatura de IA. Sem push, PR ou deploy sem pedido explícito. Nunca commitar `.env` ou segredos.
- Node: `export PATH=/home/vieiralucas/.nvm/versions/node/v24.22.1/bin:$PATH`.
