import { Combinations, Cost, Cover, Idea, Lab, Permutations, Pruning, Subsets } from './chapters.jsx'

// Estudo de backtracking: escolher, explorar e desfazer, com a árvore de decisão
// animada, o código rodando linha a linha e um laboratório no fim.
export const backtracking = {
  slug: 'backtracking',
  title: 'Backtracking',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Escolher, explorar e desfazer: subconjuntos, permutações, combinações e poda, com a árvore de decisão animada e o porquê do custo 2ⁿ e n!.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'idea', page: 1, title: 'Choose, Explore, Un-choose', Content: Idea },
    { id: 'subsets', page: 2, title: 'Subsets', Content: Subsets },
    { id: 'permutations', page: 3, title: 'Permutations', Content: Permutations },
    { id: 'combinations', page: 4, title: 'Combinations: n Choose k', Content: Combinations },
    { id: 'pruning', page: 5, title: 'Pruning', Content: Pruning },
    { id: 'cost', page: 6, title: 'Why It Costs 2ⁿ or n!', Content: Cost },
    { id: 'lab', page: 7, title: 'Practice Lab', Content: Lab },
  ],
}
