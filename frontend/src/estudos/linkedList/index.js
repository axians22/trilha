import { Cover, Cycle, Lab, Middle, Nodes, Reverse } from './chapters.jsx'

// Estudo de Linked List com animações: nós e ponteiros, inversão, meio com dois
// ponteiros e detecção de ciclo; o último capítulo é o laboratório.
export const linkedList = {
  slug: 'linked-list',
  title: 'Linked List',
  track: 'dsa',
  paged: true,
  description:
    'Lista ligada com nós e ponteiros: inserção no início em O(1), inverter a lista, achar o meio com lento e rápido e detectar ciclo (Floyd), com animações e laboratório.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'nodes', page: 1, title: 'Nodes and Pointers', Content: Nodes },
    { id: 'reverse', page: 2, title: 'Reverse a Linked List', Content: Reverse },
    { id: 'middle', page: 3, title: 'Find the Middle: Slow and Fast', Content: Middle },
    { id: 'cycle', page: 4, title: 'Detect a Cycle', Content: Cycle },
    { id: 'lab', page: 5, title: 'Practice Lab', Content: Lab },
  ],
}
