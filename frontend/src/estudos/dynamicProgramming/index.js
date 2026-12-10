import { Cover, Grid, Idea, Knapsack, Lab, Memo, RecognizeDp, Stairs } from './chapters.jsx'

// Estudo de programação dinâmica: da recursão ingênua ao memo e à tabela, com
// três problemas clássicos animados célula a célula e um laboratório no fim.
export const dynamicProgramming = {
  slug: 'dynamic-programming',
  title: 'Dynamic Programming',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Da recursão ingênua ao memo e à tabela: subproblemas repetidos, escada, mochila 0/1 e menor caminho na grade, com tabelas animadas célula a célula.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'idea', page: 1, title: 'Overlapping Subproblems', Content: Idea },
    { id: 'memo', page: 2, title: 'Recursion, Memo and Table', Content: Memo },
    { id: 'stairs', page: 3, title: 'Climbing Stairs', Content: Stairs },
    { id: 'knapsack', page: 4, title: '0/1 Knapsack', Content: Knapsack },
    { id: 'grid', page: 5, title: 'Minimum Path Sum', Content: Grid },
    { id: 'recognize', page: 6, title: 'Recognizing a DP Problem', Content: RecognizeDp },
    { id: 'lab', page: 7, title: 'Practice Lab', Content: Lab },
  ],
}
