import { Boundaries, Classic, Cost, Cover, Lab, LowerBound, OnAnswer } from './chapters.jsx'

// Estudo de Binary Search com animações: a busca clássica, as armadilhas dos
// limites, lower bound, busca na resposta e o custo; o último é o laboratório.
export const binarySearch = {
  slug: 'binary-search',
  title: 'Binary Search',
  track: 'dsa',
  paged: true,
  description:
    'Busca binária em lista ordenada, armadilhas de limite, primeira posição verdadeira (lower bound) e busca na resposta, em O(log n), com animações e laboratório.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'classic', page: 1, title: 'Searching a Sorted List', Content: Classic },
    { id: 'boundaries', page: 2, title: 'Loop Condition and Off-by-One', Content: Boundaries },
    { id: 'lower-bound', page: 3, title: 'First Position Where It Becomes True', Content: LowerBound },
    { id: 'on-answer', page: 4, title: 'Binary Search on the Answer', Content: OnAnswer },
    { id: 'cost', page: 5, title: 'Why It Is O(log n)', Content: Cost },
    { id: 'lab', page: 6, title: 'Practice Lab', Content: Lab },
  ],
}
