# Plano: lições animadas de DSA

> **Substituído em 2026-12-09** por `plano-2026-12-09-visual-roadpath-e-dsa.md`: as lições deste plano foram
> apagadas (a pedido do dono) e `/aprender` passou a mostrar os estudos de DSA copiados do roadpath.

Objetivo: ensinar os 12 padrões de DSA com animação passo a passo, no site, sem backend e sem biblioteca nova.
Primeiro entrega: motor + lição **Dois ponteiros**, aprovada antes no mockup ("Lição" no Trilha mockup).

## Decisões (as mais simples; o dono pode trocar)

1. **Sem backend e sem banco.** As lições são código do frontend. Nada de dado pessoal, nada de upload.
2. **Rota `/aprender` (lista) e `/aprender/:tema` (lição)**, dentro do app já logado, na mesma proteção das outras telas.
   "Aberta a todos" = a todo usuário que entra. Abrir para visitante sem login exige tela pública e mudar o acesso
   (hoje só entra quem tem convite): fica **fora deste plano**, junto da lista de espera.
3. **Sem biblioteca de animação.** React + SVG/CSS. Animação só troca de estado; quem reproduz é um relógio simples.
4. **Gravador de passos.** Cada algoritmo é uma função pura `(entrada) => Passo[]`. A tela só reproduz a lista, o que
   deixa a lição testável sem tela e permite voltar, avançar e pausar sem lógica extra.
5. Texto das lições em português; código em **Python, Java, JavaScript e C++**, à escolha do aluno (a escolha fica no
   navegador); a mesma linha lógica é destacada nas quatro; cores só por token CSS; sem emojis.

## Arquitetura

```
lib/lessons/
  engine.ts          tipos Passo, validação de entrada, useStepper (índice, play, velocidade)
  two-pointers.ts    gravador + código + textos da lição
  index.ts           lista de lições (slug, título, componente)
components/lessons/
  Stepper.tsx        controles: Anterior, Play/Pausa, Próximo, Reiniciar, velocidade, "Passo n de N"
  CodeView.tsx       código com a linha atual destacada
  ArrayView.tsx      células, ponteiros (esq/dir), descartadas, achadas
pages/AprenderPage.tsx   lista das lições
pages/LicaoPage.tsx      lição: visualizador + código + frase + entrada editável
```

## Fluxo e estados

```
entrada --valida--> gravador --> Passo[] --> useStepper(i, tocando, velocidade) --> telas
                         ^ entrada nova: recomeça no passo 0 e para o relógio
```
Estados do relógio: parado -> tocando -> parado (no último passo ou ao pausar). Trocar de lição ou sair da tela
limpa o temporizador.

## Revisão

| Seção | Nota | O que falta para 10 |
|---|---|---|
| Arquitetura | 9 | Confirmar que a rota fica na `Layout` atual e o link no Início do aluno |
| Fluxo e estados | 9 | Teste do gravador cobrindo "achou", "não existe par" e entrada de 1 item |
| Bordas | 8 | Ver abaixo |
| Listas/paginação | 10 | Não há lista com dados do servidor (12 lições fixas) |
| Segurança | 9 | Entrada do usuário é só texto numérico, validada e renderizada como texto (React escapa); sem `dangerouslySetInnerHTML` |
| Testes | 8 | Ver matriz |
| Performance | 10 | Até 10 itens por entrada: trivial |
| Migração | 10 | Nada a migrar; rollback = reverter o commit |

Bordas: entrada vazia, não numérica, acima de 10 itens, número fora de -99..99, desordenada (o gravador ordena e avisa),
duplicados (permitidos), alvo impossível (termina em "não existe par"), `prefers-reduced-motion` (sem transição e sem
play automático; só passo a passo), troca de entrada com a animação tocando, rápido clicar em Próximo no último passo,
teclado (todos os controles são `button`; foco visível), leitor de tela (frase do passo em `aria-live="polite"`).

## Testes

| Nível | O quê |
|---|---|
| Unidade | gravador de Dois ponteiros: acha par, soma menor/maior, sem par, 1 item, duplicados; validação da entrada |
| Componente | Próximo/Anterior mudam a frase e a linha destacada; Play avança com relógio falso; entrada inválida mostra erro e mantém a anterior; reduzir movimento desabilita Play |
| Rota | `/aprender` lista as lições; `/aprender/dois-ponteiros` abre; tema inexistente volta à lista |
| Já existe | `App.spec`, `Trail.spec` (padrão de `mockApi`); lint e build |

## Passos (cada um fecha com `/testar`)

1. Motor: `engine.ts` + testes (tipos, validação, `useStepper`).
2. Componentes `Stepper`, `CodeView`, `ArrayView` + testes.
3. Lição Dois ponteiros (gravador, textos, código) + `LicaoPage`.
4. Rotas `/aprender`, link no Início do aluno e no encontro 2; noindex no nginx se a rota for privada.
5. Revisão (`/revisar`), progresso.md, commit (`/entregar`).
6. Lições seguintes, uma por commit: Hash, Janela deslizante, Pilha, Busca binária; Lista ligada, Árvores, Grafos;
   Heap, Backtracking, Programação dinâmica (os três últimos pedem desenho de nós e tabela).

## Critérios de pronto (lição 1)

- Entrada editável, 6 controles, código com linha destacada, frase por passo, tudo por teclado.
- Respeita tema claro e escuro e reduzir movimento; contraste mínimo de 4,5:1.
- Testes de unidade e de componente passando; lint e build limpos.

## Fora do plano

Abrir para visitantes sem login; salvar progresso por aluno; exercícios com correção automática.
