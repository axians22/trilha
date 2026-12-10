# Trilha: convenções do projeto

Site da mentoria de entrevistas (currículo e LinkedIn, RH e seis encontros ao vivo), parceiro do Scalex, mas uma aplicação separada:
repositório, banco e deploy próprios. Backend NestJS (`backend/`), frontend React + Tailwind (`frontend/`), Postgres
do `docker-compose.yaml` (porta 5435). Documentação em `docs/claude-stack/` (planos, QA, segurança, progresso).

## Frontend
- Interface em **português**. Documentação em português.
- Visual igual ao do roadpath (`/home/vieiralucas/projects/git-repo/roadpath/client`), desde 2026-12-09: fundo branco,
  texto slate, `.panel`, botões `.btn-primary` índigo / `.btn-secondary` / `.btn-ghost`, `.field`, caixas de caderno
  pink/sky/emerald/amber/violet; paleta padrão do Tailwind; fonte do sistema; só tema claro (`frontend/src/index.css`).
- As telas da trilha, da turma e do login pintam as cores pelos tokens de `frontend/src/index.css` (valores da
  paleta do roadpath). Cabeçalho branco fixo de 57px (a barra fixa dos estudos fica logo abaixo), com a conta em
  `components/AccountMenu.tsx` (Entrar, Ver perfil, Sair).
- Sem emojis na interface. Ícones são SVG de `frontend/src/components/ui/icons.tsx`; os das etapas da trilha em
  `components/StageIcons.tsx` (traço do roadpath); nos estudos, `frontend/src/estudos/glyphs.jsx`. ✓ ✗ ← → podem
  ser texto, ▶ ◀ não (viram emoji).
- `/aprender`: os 12 estudos de Data Structures & Algorithms copiados do roadpath (`frontend/src/estudos/`, em JS,
  conteúdo em inglês); o concluído de cada tópico fica no navegador.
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
