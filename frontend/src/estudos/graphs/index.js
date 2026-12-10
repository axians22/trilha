import { Basics, Bfs, Components, Cover, Dfs, Grids, Lab, ShortestPath } from './chapters.jsx'

// Estudo de grafos com animações: lista de adjacência, BFS, DFS, menor caminho,
// grades (número de ilhas) e componentes conexos; o último capítulo é o laboratório.
export const graphs = {
  slug: 'graphs',
  title: 'Graphs',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Grafos: vértices, arestas e lista de adjacência, BFS e DFS com conjunto de visitados, menor caminho, número de ilhas e componentes conexos, com animações.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'basics', page: 1, title: 'Vertices, Edges and Adjacency Lists', Content: Basics },
    { id: 'bfs', page: 2, title: 'Breadth-First Search', Content: Bfs },
    { id: 'dfs', page: 3, title: 'Depth-First Search', Content: Dfs },
    { id: 'shortest-path', page: 4, title: 'Shortest Path with BFS', Content: ShortestPath },
    { id: 'grids', page: 5, title: 'Grids and Number of Islands', Content: Grids },
    { id: 'components', page: 6, title: 'Connected Components', Content: Components },
    { id: 'lab', page: 7, title: 'Practice Lab', Content: Lab },
  ],
}
