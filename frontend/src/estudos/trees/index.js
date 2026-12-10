import { Bfs, Bst, Cover, Dfs, Invert, Lab, MaxDepth, Vocabulary } from './chapters.jsx'

// Estudo de árvores binárias com animações: vocabulário, DFS, BFS, profundidade,
// inverter, árvore de busca e ancestral comum; o último capítulo é o laboratório.
export const trees = {
  slug: 'trees',
  title: 'Trees',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Árvores binárias: raiz, folhas e altura, DFS e BFS, profundidade máxima, inverter a árvore e ancestral comum na árvore de busca, com animações e laboratório.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'vocabulary', page: 1, title: 'Tree Vocabulary', Content: Vocabulary },
    { id: 'dfs', page: 2, title: 'Depth-First: Preorder, Inorder, Postorder', Content: Dfs },
    { id: 'bfs', page: 3, title: 'Breadth-First: Level Order', Content: Bfs },
    { id: 'max-depth', page: 4, title: 'Maximum Depth', Content: MaxDepth },
    { id: 'invert', page: 5, title: 'Invert a Binary Tree', Content: Invert },
    { id: 'bst', page: 6, title: 'Binary Search Trees and the LCA', Content: Bst },
    { id: 'lab', page: 7, title: 'Practice Lab', Content: Lab },
  ],
}
