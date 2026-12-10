import { formatValue, runTrace } from '../dsa/trace.js'

// Grafos: funções puras do estudo. Os grafos de exemplo (com a posição de cada
// vértice no desenho), os passos das animações, os rastreios linha a linha e os
// desafios do laboratório saem daqui; os componentes só desenham.

export { formatValue }

// Lista de adjacência a partir das arestas (sem direção, ou com direção).
export function buildGraph(n, edges, directed = false) {
  const graph = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    graph[a].push(b)
    if (!directed) graph[b].push(a)
  }
  return graph
}

// Grafo principal: 6 vértices, 7 arestas.
//   1 ─── 3
//  /     / \
// 0     /   5
//  \   /   /
//   2 ─── 4
export const MAIN = {
  n: 6,
  edges: [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
  ],
  pos: [
    { x: 34, y: 100 },
    { x: 114, y: 36 },
    { x: 114, y: 164 },
    { x: 200, y: 36 },
    { x: 200, y: 164 },
    { x: 276, y: 100 },
  ],
  width: 310,
  height: 200,
}

// Grafo com três pedaços soltos: {0, 1, 2}, {3, 4, 5} e {6}.
export const SPLIT = {
  n: 7,
  edges: [
    [0, 1],
    [0, 2],
    [1, 2],
    [3, 4],
    [4, 5],
  ],
  pos: [
    { x: 36, y: 46 },
    { x: 106, y: 46 },
    { x: 71, y: 130 },
    { x: 152, y: 46 },
    { x: 194, y: 130 },
    { x: 236, y: 46 },
    { x: 290, y: 120 },
  ],
  width: 320,
  height: 170,
}

// Grade do capítulo de ilhas: 1 = terra, 0 = água.
export const ISLANDS = [
  [1, 1, 0, 0, 0],
  [1, 0, 0, 1, 0],
  [0, 0, 1, 1, 0],
  [0, 0, 0, 0, 1],
]

// Grafo pequeno do laboratório.
export const LAB = {
  n: 5,
  edges: [
    [0, 1],
    [0, 4],
    [1, 2],
    [1, 3],
    [3, 4],
  ],
}

const edgesText = (edges) => `[${edges.map(([a, b]) => `[${a}, ${b}]`).join(', ')}]`
const gridText = (grid) => `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`

export function bfsOrder(graph, start) {
  const visited = new Set([start])
  const queue = [start]
  const order = []
  while (queue.length > 0) {
    const v = queue.shift()
    order.push(v)
    for (const next of graph[v]) {
      if (!visited.has(next)) {
        visited.add(next)
        queue.push(next)
      }
    }
  }
  return order
}

export function dfsOrder(graph, start, seen = []) {
  seen.push(start)
  for (const next of graph[start]) if (!seen.includes(next)) dfsOrder(graph, next, seen)
  return seen
}

export function distances(graph, start) {
  const dist = Array.from({ length: graph.length }, () => -1)
  const parent = Array.from({ length: graph.length }, () => -1)
  dist[start] = 0
  const queue = [start]
  while (queue.length > 0) {
    const v = queue.shift()
    for (const next of graph[v]) {
      if (dist[next] === -1) {
        dist[next] = dist[v] + 1
        parent[next] = v
        queue.push(next)
      }
    }
  }
  return { dist, parent }
}

export function componentsOf(graph) {
  const seen = new Set()
  const groups = []
  for (let v = 0; v < graph.length; v++) {
    if (seen.has(v)) continue
    const group = []
    const stack = [v]
    seen.add(v)
    while (stack.length > 0) {
      const u = stack.pop()
      group.push(u)
      for (const next of graph[u]) {
        if (!seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
    groups.push(group)
  }
  return groups
}

export function countIslands(grid) {
  const copy = grid.map((row) => [...row])
  let count = 0
  const sink = (r, c) => {
    if (copy[r]?.[c] !== 1) return
    copy[r][c] = 0
    sink(r + 1, c)
    sink(r - 1, c)
    sink(r, c + 1)
    sink(r, c - 1)
  }
  for (let r = 0; r < copy.length; r++) {
    for (let c = 0; c < copy[0].length; c++) {
      if (copy[r][c] === 1) {
        count++
        sink(r, c)
      }
    }
  }
  return count
}

// ---------------------------------------------------------------------------
// Rastreios linha a linha. Cada um é { input, params, code, run }.

function buildTrace({ n, edges }) {
  return {
    input: `n = ${n}, edges = ${edgesText(edges)}`,
    params: ['n', 'edges'],
    code: [
      'function buildGraph(n: number, edges: number[][]): number[][] {',
      '  const graph: number[][] = [];',
      '  for (let v = 0; v < n; v++) graph.push([]);',
      '  for (const [a, b] of edges) {',
      '    graph[a].push(b);',
      '    graph[b].push(a); // undirected: both directions',
      '  }',
      '  return graph;',
      '}',
    ],
    run(t) {
      const graph = []
      t(1, { n, graph }, 'graph starts as an empty list of lists.')
      for (let v = 0; v < n; v++) graph.push([])
      t(2, { n, graph }, `One empty neighbor list for each of the ${n} vertices: graph[v] will hold the neighbors of v.`)
      for (const [a, b] of edges) {
        t(3, { a, b, graph }, `Next edge: ${a} — ${b}.`)
        graph[a].push(b)
        t(4, { a, b, graph }, `Add ${b} to the list of ${a}: graph[${a}] = ${formatValue(graph[a])}.`)
        graph[b].push(a)
        t(5, { a, b, graph }, `The edge works both ways, so add ${a} to the list of ${b}: graph[${b}] = ${formatValue(graph[b])}.`)
      }
      t(7, { graph }, `Return the adjacency list. ${edges.length} edges became ${2 * edges.length} entries, one per direction.`)
    },
  }
}

function bfsTrace({ n, edges }, start) {
  return {
    input: `graph built from n = ${n}, edges = ${edgesText(edges)}, start = ${start}`,
    params: ['graph', 'start'],
    code: [
      'function bfs(graph: number[][], start: number): number[] {',
      '  const visited = new Set<number>([start]);',
      '  const queue: number[] = [start];',
      '  const order: number[] = [];',
      '  while (queue.length > 0) {',
      '    const v = queue.shift()!;',
      '    order.push(v);',
      '    for (const next of graph[v]) {',
      '      if (!visited.has(next)) {',
      '        visited.add(next);',
      '        queue.push(next);',
      '      }',
      '    }',
      '  }',
      '  return order;',
      '}',
    ],
    run(t) {
      const graph = buildGraph(n, edges)
      const visited = new Set([start])
      const queue = [start]
      const order = []
      const vars = (extra) => ({ ...extra, queue: [...queue], visited: [...visited], order: [...order] })
      t(1, vars({ start }), `Mark the start, ${start}, as visited right away, so nobody adds it twice.`)
      t(2, vars({ start }), `The queue starts with ${start}.`)
      t(3, vars({ start }), 'order will list the vertices in the order BFS visits them.')
      while (queue.length > 0) {
        const v = queue.shift()
        t(5, vars({ v }), `Take ${v} from the front of the queue.`)
        order.push(v)
        t(6, vars({ v }), `Visit ${v}. Its neighbors are ${formatValue(graph[v])}.`)
        for (const next of graph[v]) {
          const fresh = !visited.has(next)
          t(8, vars({ v, next }), fresh ? `${next} was never seen: discover it.` : `${next} is already visited: skip it.`)
          if (fresh) {
            visited.add(next)
            queue.push(next)
            t(10, vars({ v, next }), `Mark ${next} as visited and put it at the back of the queue.`)
          }
        }
      }
      t(4, vars({}), 'The queue is empty: every reachable vertex was visited.')
      t(14, { order }, `Return ${formatValue(order)}.`)
    },
  }
}

function dfsTrace({ n, edges }, start) {
  return {
    input: `graph built from n = ${n}, edges = ${edgesText(edges)}, v = ${start}, seen = {}`,
    params: ['graph', 'v', 'seen'],
    code: [
      'function dfs(graph: number[][], v: number, seen: Set<number>) {',
      '  seen.add(v);',
      '  for (const next of graph[v]) {',
      '    if (!seen.has(next)) dfs(graph, next, seen);',
      '  }',
      '}',
    ],
    run(t) {
      const graph = buildGraph(n, edges)
      const seen = new Set()
      function go(v, depth) {
        seen.add(v)
        t(1, { v, seen: [...seen], depth }, `dfs(${v}): mark ${v} as seen. Its neighbors are ${formatValue(graph[v])}.`)
        for (const next of graph[v]) {
          const fresh = !seen.has(next)
          t(
            3,
            { v, next, seen: [...seen], depth },
            fresh ? `${next} is not seen yet: go deeper, call dfs(${next}). ${v} waits.` : `${next} is already seen: skip it.`,
          )
          if (fresh) go(next, depth + 1)
        }
        t(
          5,
          { v, seen: [...seen], depth },
          depth > 0
            ? `All neighbors of ${v} are done: return to the caller.`
            : `All neighbors of ${v} are done, so the search is over. Visit order: ${formatValue([...seen])}.`,
        )
      }
      go(start, 0)
    },
  }
}

function pathTrace({ n, edges }, s, target) {
  return {
    input: `graph built from n = ${n}, edges = ${edgesText(edges)}, s = ${s}, t = ${target}`,
    params: ['graph', 's', 't'],
    code: [
      'function shortestPath(graph: number[][], s: number, t: number) {',
      '  const dist: number[] = new Array(graph.length).fill(-1);',
      '  dist[s] = 0;',
      '  const queue: number[] = [s];',
      '  while (queue.length > 0) {',
      '    const v = queue.shift()!;',
      '    if (v === t) return dist[v];',
      '    for (const next of graph[v]) {',
      '      if (dist[next] === -1) {',
      '        dist[next] = dist[v] + 1;',
      '        queue.push(next);',
      '      }',
      '    }',
      '  }',
      '  return -1;',
      '}',
    ],
    run(t) {
      const graph = buildGraph(n, edges)
      const dist = Array.from({ length: n }, () => -1)
      dist[s] = 0
      const queue = [s]
      t(2, { s, t: target, dist: [...dist] }, `dist[v] = -1 means "not reached yet". The start ${s} is 0 steps from itself.`)
      t(3, { dist: [...dist], queue: [...queue] }, `The queue starts with ${s}.`)
      while (queue.length > 0) {
        const v = queue.shift()
        t(5, { v, dist: [...dist], queue: [...queue] }, `Take ${v} from the queue. It is ${dist[v]} step(s) from ${s}.`)
        if (v === target) {
          t(6, { v, dist: [...dist] }, `${v} is the target. BFS reached it in the fewest steps possible: return ${dist[v]}.`)
          return
        }
        t(6, { v, t: target, dist: [...dist] }, `${v} is not the target ${target}.`)
        for (const next of graph[v]) {
          const fresh = dist[next] === -1
          t(8, { v, next, dist: [...dist], queue: [...queue] }, fresh ? `dist[${next}] is -1: ${next} is reached for the first time.` : `${next} already has a distance (${dist[next]}): skip it.`)
          if (fresh) {
            dist[next] = dist[v] + 1
            queue.push(next)
            t(9, { v, next, dist: [...dist], queue: [...queue] }, `dist[${next}] = dist[${v}] + 1 = ${dist[next]}. ${next} joins the queue.`)
          }
        }
      }
      t(14, { dist }, 'The target was never reached: return -1.')
    },
  }
}

function componentsTrace({ n, edges }) {
  return {
    input: `graph built from n = ${n}, edges = ${edgesText(edges)}`,
    params: ['graph'],
    code: [
      'function countComponents(graph: number[][]): number {',
      '  const seen = new Set<number>();',
      '  let count = 0;',
      '  for (let v = 0; v < graph.length; v++) {',
      '    if (seen.has(v)) continue;',
      '    count++; // nobody reached v yet: a new component',
      '    const stack = [v];',
      '    seen.add(v);',
      '    while (stack.length > 0) {',
      '      const u = stack.pop()!;',
      '      for (const next of graph[u]) {',
      '        if (!seen.has(next)) {',
      '          seen.add(next);',
      '          stack.push(next);',
      '        }',
      '      }',
      '    }',
      '  }',
      '  return count;',
      '}',
    ],
    run(t) {
      const graph = buildGraph(n, edges)
      const seen = new Set()
      let count = 0
      t(2, { seen: [], count }, 'Nothing seen yet, count = 0.')
      for (let v = 0; v < n; v++) {
        const old = seen.has(v)
        t(4, { v, seen: [...seen], count }, old ? `${v} was already reached from an earlier start: skip it.` : `${v} was never reached.`)
        if (old) continue
        count++
        t(5, { v, seen: [...seen], count }, `So ${v} starts a new component: count = ${count}.`)
        const stack = [v]
        seen.add(v)
        t(7, { v, stack: [...stack], seen: [...seen], count }, `Put ${v} on the stack and mark it seen. Now flood everything connected to it.`)
        while (stack.length > 0) {
          const u = stack.pop()
          t(9, { u, stack: [...stack], seen: [...seen], count }, `Pop ${u}. Its neighbors: ${formatValue(graph[u])}.`)
          for (const next of graph[u]) {
            const fresh = !seen.has(next)
            t(11, { u, next, stack: [...stack], seen: [...seen], count }, fresh ? `${next} is new: it belongs to the same component.` : `${next} is already seen.`)
            if (fresh) {
              seen.add(next)
              stack.push(next)
              t(13, { u, next, stack: [...stack], seen: [...seen], count }, `Mark ${next} seen and push it.`)
            }
          }
        }
      }
      t(18, { count }, `Every vertex was checked. Return ${count}.`)
    },
  }
}

function islandsTrace(start) {
  return {
    input: `grid = ${gridText(start)}`,
    params: ['grid', 'r', 'c'],
    code: [
      'function numIslands(grid: number[][]): number {',
      '  let count = 0;',
      '  for (let r = 0; r < grid.length; r++)',
      '    for (let c = 0; c < grid[0].length; c++)',
      '      if (grid[r][c] === 1) {',
      '        count++; // new island found',
      '        sink(grid, r, c); // erase the whole island',
      '      }',
      '  return count;',
      '}',
      'function sink(grid: number[][], r: number, c: number) {',
      '  if (grid[r]?.[c] !== 1) return; // outside or water',
      '  grid[r][c] = 0; // mark as visited',
      '  sink(grid, r + 1, c);',
      '  sink(grid, r - 1, c);',
      '  sink(grid, r, c + 1);',
      '  sink(grid, r, c - 1);',
      '}',
    ],
    run(t) {
      const grid = start.map((row) => [...row])
      let count = 0
      const snapshot = () => grid.map((row) => [...row])
      t(1, { grid: snapshot(), count }, 'count starts at 0.')
      function sink(r, c, depth) {
        t(11, { grid: snapshot(), r, c, depth }, `sink(${r}, ${c}): grid[${r}][${c}] is 1, land. Keep going.`)
        grid[r][c] = 0
        t(12, { grid: snapshot(), r, c, depth }, `Set grid[${r}][${c}] = 0, so this cell is never counted again.`)
        const moves = [
          [13, r + 1, c, 'below'],
          [14, r - 1, c, 'above'],
          [15, r, c + 1, 'to the right'],
          [16, r, c - 1, 'to the left'],
        ]
        for (const [line, nr, nc, where] of moves) {
          const cell = grid[nr]?.[nc]
          if (cell === 1) {
            t(line, { grid: snapshot(), r, c, depth }, `The cell ${where}, (${nr}, ${nc}), is land: call sink(${nr}, ${nc}).`)
            sink(nr, nc, depth + 1)
          } else {
            t(
              line,
              { grid: snapshot(), r, c, depth },
              cell === undefined
                ? `sink(${nr}, ${nc}) is outside the grid: it returns at once.`
                : `sink(${nr}, ${nc}): the cell ${where} is 0 (water or done): it returns at once.`,
            )
          }
        }
      }
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
          const land = grid[r][c] === 1
          t(4, { grid: snapshot(), r, c, count }, land ? `grid[${r}][${c}] is 1: land nobody has counted.` : `grid[${r}][${c}] is 0: water or already erased.`)
          if (land) {
            count++
            t(5, { grid: snapshot(), r, c, count }, `A new island: count = ${count}.`)
            t(6, { grid: snapshot(), r, c, count }, `Erase every land cell connected to (${r}, ${c}).`)
            sink(r, c, 1)
          }
        }
      }
      t(8, { grid: snapshot(), count }, `Every cell was checked. Return ${count}.`)
    },
  }
}

export const ISLANDS_TRACE_GRID = [
  [1, 1, 0],
  [0, 1, 0],
  [0, 0, 1],
]
export const ISLANDS_LAB_GRID = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
export const COMPONENTS_LAB = {
  n: 6,
  edges: [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 5],
  ],
}

export const TRACES = {
  buildGraph: buildTrace(MAIN),
  bfs: bfsTrace(MAIN, 0),
  dfs: dfsTrace(MAIN, 0),
  shortestPath: pathTrace(MAIN, 0, 5),
  numIslands: islandsTrace(ISLANDS_TRACE_GRID),
  countComponents: componentsTrace(SPLIT),
  // Laboratório.
  bfsLab: bfsTrace(LAB, 0),
  dfsLab: dfsTrace(LAB, 0),
  pathLab: pathTrace(LAB, 2, 4),
  islandsLab: islandsTrace(ISLANDS_LAB_GRID),
  componentsLab: componentsTrace(COMPONENTS_LAB),
  costLab: bfsTrace(LAB, 3),
}

export const traceSteps = (key) => runTrace(TRACES[key])

// ---------------------------------------------------------------------------
// Passos das animações. Cada passo: text, label, tones (vértice → tom),
// edgeTones ("a-b" com a < b → tom), badges (vértice → texto), lists e count.

export const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`)

// Montar a lista de adjacência aresta por aresta; no fim, a versão com direção.
export function adjacencySteps() {
  const { n, edges } = MAIN
  const graph = Array.from({ length: n }, () => [])
  const steps = [
    {
      label: 'undirected',
      shown: [],
      rows: graph.map((list) => [...list]),
      tones: {},
      text: 'A graph is a set of vertices (the circles) joined by edges (the lines). Think of cities and roads. Start with 6 vertices and no edges: every neighbor list is empty.',
    },
  ]
  edges.forEach(([a, b], index) => {
    graph[a].push(b)
    graph[b].push(a)
    steps.push({
      label: 'undirected',
      shown: edges.slice(0, index + 1),
      active: edgeKey(a, b),
      rows: graph.map((list) => [...list]),
      changed: [a, b],
      tones: { [a]: 'current', [b]: 'current' },
      count: index + 1,
      quick: index > 2,
      text:
        index === 0
          ? `Edge ${a} — ${b}. Undirected means a two-way road, so ${b} goes into the list of ${a} and ${a} goes into the list of ${b}.`
          : `Edge ${a} — ${b}: add ${b} to the list of ${a} and ${a} to the list of ${b}.`,
    })
  })
  steps.push({
    label: 'undirected',
    shown: edges,
    rows: graph.map((list) => [...list]),
    tones: {},
    count: edges.length,
    text: `Done: 7 edges, 14 list entries. To find the neighbors of a vertex, read its list: the neighbors of 2 are ${graph[2].join(', ')}. That is the adjacency list.`,
  })
  const directed = buildGraph(n, edges, true)
  steps.push({
    label: 'directed',
    shown: edges,
    directed: true,
    rows: directed,
    tones: {},
    count: edges.length,
    text: 'In a directed graph every edge is one-way, like a one-way street or "follows" on a social network. Edge 0 → 1 adds 1 to the list of 0 only, so there are 7 entries, not 14.',
  })
  steps.push({
    label: 'directed',
    shown: edges,
    directed: true,
    rows: directed,
    tones: { 5: 'special' },
    count: edges.length,
    text: 'Now 5 has an empty list: you can arrive at 5, but no edge leaves it. The direction changes which vertices you can reach.',
  })
  return steps
}

// BFS no grafo principal; com `withPath`, mostra as distâncias e refaz o caminho até 5.
export function graphBfsSteps(withPath = false) {
  const { n, edges } = MAIN
  const graph = buildGraph(n, edges)
  const steps = []
  const visited = new Set([0])
  const queue = [0]
  const order = []
  const dist = { 0: 0 }
  const parent = {}
  const label = withPath ? 'shortest path from 0' : 'BFS from 0'
  function snap(current, text, active = null, quick = false) {
    const tones = {}
    for (const v of queue) tones[v] = 'frontier'
    for (const v of order) tones[v] = 'done'
    if (current !== null) tones[current] = 'current'
    const edgeTones = {}
    for (const [child, p] of Object.entries(parent)) edgeTones[edgeKey(Number(child), p)] = 'done'
    if (active) edgeTones[edgeKey(active[0], active[1])] = 'active'
    const badges = withPath ? Object.fromEntries(Object.entries(dist).map(([v, d]) => [v, `d=${d}`])) : {}
    steps.push({
      label,
      tones,
      edgeTones,
      badges,
      quick,
      count: order.length,
      lists: [
        { label: 'queue (front on the left)', items: [...queue], tone: 'amber' },
        { label: withPath ? 'visited' : 'visited set', items: [...visited], tone: 'sky' },
        { label: 'visit order', items: [...order], tone: 'emerald' },
      ],
      text,
    })
  }
  snap(
    null,
    withPath
      ? 'BFS explores in rings: first everything 1 edge away, then 2 edges, then 3. So the first time it reaches a vertex, it took the fewest edges possible. Start at 0, distance 0.'
      : 'BFS on a graph works like on a tree, with one addition: a visited set. Graphs have cycles (0-1-3-2-0), so without it BFS would loop forever. Start: 0 in the queue and in visited.',
  )
  while (queue.length > 0) {
    const v = queue.shift()
    order.push(v)
    snap(v, `Take ${v} from the front of the queue${withPath ? ` (distance ${dist[v]})` : ''}. Its neighbors are ${graph[v].join(', ')}.`)
    for (const next of graph[v]) {
      if (visited.has(next)) {
        snap(v, `${next} is already in visited: skip it.${next === parent[v] ? ` It is where ${v} came from.` : ''}`, [v, next], true)
        continue
      }
      visited.add(next)
      queue.push(next)
      parent[next] = v
      dist[next] = dist[v] + 1
      snap(
        v,
        withPath
          ? `${next} is new: its distance is ${dist[v]} + 1 = ${dist[next]}, and it came from ${v}. Into the queue.`
          : `${next} is new: add it to visited and to the back of the queue.`,
        [v, next],
        true,
      )
    }
  }
  if (!withPath) {
    snap(null, `The queue is empty. Visit order: ${order.join(', ')}. Each vertex entered the queue once and each edge was checked from both ends: O(V + E).`)
    return steps
  }
  // Refaz o caminho de 5 até 0 pelos pais.
  const path = [5]
  while (path[0] !== 0) path.unshift(parent[path[0]])
  const tones = Object.fromEntries(order.map((v) => [v, 'dim']))
  for (const v of path) tones[v] = 'special'
  const edgeTones = {}
  for (let k = 1; k < path.length; k++) edgeTones[edgeKey(path[k - 1], path[k])] = 'special'
  steps.push({
    label: 'path 0 → 5',
    tones,
    edgeTones,
    badges: Object.fromEntries(Object.entries(dist).map(([v, d]) => [v, `d=${d}`])),
    count: order.length,
    lists: [{ label: 'path', items: path, tone: 'violet' }],
    text: `To get the path, walk back from 5 through the vertex each one came from: 5 ← ${parent[5]} ← ${parent[parent[5]]} ← 0. The shortest path is ${path.join(' → ')}: ${dist[5]} edges.`,
  })
  return steps
}

// DFS recursivo no grafo principal: a pilha de chamadas fica ao lado.
export function graphDfsSteps() {
  const { n, edges } = MAIN
  const graph = buildGraph(n, edges)
  const steps = []
  const seen = []
  const stack = []
  const treeEdges = []
  function snap(current, text, active = null, quick = false) {
    const tones = {}
    for (const v of seen) tones[v] = 'done'
    for (const v of stack) tones[v] = 'frontier'
    if (current !== null) tones[current] = 'current'
    const edgeTones = {}
    for (const [a, b] of treeEdges) edgeTones[edgeKey(a, b)] = 'done'
    if (active) edgeTones[edgeKey(active[0], active[1])] = 'active'
    steps.push({
      label: 'DFS from 0',
      tones,
      edgeTones,
      quick,
      count: seen.length,
      lists: [
        { label: 'call stack (top on the right)', items: [...stack], tone: 'amber' },
        { label: 'seen (in visit order)', items: [...seen], tone: 'emerald' },
      ],
      text,
    })
  }
  snap(null, 'DFS follows one path as far as it can, and only backs up when it hits a dead end. Like walking a maze with one hand on the wall. Start with dfs(0).')
  function go(v) {
    seen.push(v)
    stack.push(v)
    snap(v, `dfs(${v}): mark ${v} as seen. Its neighbors are ${graph[v].join(', ')}.`)
    for (const next of graph[v]) {
      if (seen.includes(next)) {
        snap(v, `${next} is already seen: skip it.`, [v, next], true)
        continue
      }
      treeEdges.push([v, next])
      snap(v, `${next} is new: go deeper right away. ${v} waits on the stack.`, [v, next], true)
      go(next)
    }
    stack.pop()
    snap(stack.at(-1) ?? null, stack.length ? `${v} has no new neighbors: back up to ${stack.at(-1)}.` : `dfs(0) is finished. Visit order: ${seen.join(', ')}.`, null, stack.length > 0)
  }
  go(0)
  return steps
}

// Componentes conexos: para cada vértice ainda não visto, uma nova cor.
const GROUP_TONES = ['done', 'special', 'indigo']
export function componentSteps() {
  const { n, edges } = SPLIT
  const graph = buildGraph(n, edges)
  const steps = []
  const groupOf = {}
  let count = 0
  function snap(current, text, quick = false) {
    const tones = {}
    for (const [v, group] of Object.entries(groupOf)) tones[v] = GROUP_TONES[group]
    if (current !== null) tones[current] = 'current'
    const edgeTones = {}
    for (const [a, b] of edges) if (groupOf[a] !== undefined && groupOf[b] !== undefined) edgeTones[edgeKey(a, b)] = 'done'
    steps.push({ label: 'components', tones, edgeTones, quick, count, lists: [{ label: 'components found', items: Array.from({ length: count }, (_, k) => `#${k + 1}`), tone: 'violet' }], text })
  }
  snap(null, 'A connected component is a group of vertices where you can get from any one to any other. Like islands of friends: no edge links one group to another. Go through the vertices 0 to 6 in order.')
  for (let v = 0; v < n; v++) {
    if (groupOf[v] !== undefined) {
      snap(null, `${v} already has a color: it was reached from an earlier start. Skip.`, true)
      continue
    }
    const group = count
    count++
    const stack = [v]
    groupOf[v] = group
    snap(v, `${v} has no color yet: component #${count} starts here. Flood out from ${v}.`)
    while (stack.length > 0) {
      const u = stack.pop()
      for (const next of graph[u]) {
        if (groupOf[next] === undefined) {
          groupOf[next] = group
          stack.push(next)
          snap(next, `${next} is connected to ${u}: it joins component #${count}.`, true)
        }
      }
    }
    if (graph[v].length === 0) snap(v, `${v} has no edges at all: it is a component by itself.`, true)
  }
  snap(null, `${count} components: {0, 1, 2}, {3, 4, 5} and {6}. Every vertex and every edge was touched once: O(V + E).`)
  return steps
}

// Número de ilhas: varre a grade; a cada terra nova, alaga a ilha inteira.
export function islandSteps() {
  const rows = ISLANDS.length
  const cols = ISLANDS[0].length
  const owner = ISLANDS.map((row) => row.map(() => null))
  const steps = []
  let count = 0
  function snap(scan, flood, text, quick = false) {
    steps.push({
      label: 'number of islands',
      cells: ISLANDS.map((row, r) => row.map((value, c) => ({ land: value === 1, island: owner[r][c] }))),
      scan,
      flood,
      count,
      quick,
      text,
    })
  }
  snap(null, null, 'A grid is a graph in disguise: each cell is a vertex, and its neighbors are the cells up, down, left and right (not diagonal). 1 is land, 0 is water. Scan the grid row by row.')
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (ISLANDS[r][c] === 0) {
        snap([r, c], null, `(${r}, ${c}) is water: skip.`, true)
        continue
      }
      if (owner[r][c] !== null) {
        snap([r, c], null, `(${r}, ${c}) is land, but it already belongs to island ${owner[r][c] + 1}: skip.`, true)
        continue
      }
      count++
      const island = count - 1
      owner[r][c] = island
      snap([r, c], [r, c], `(${r}, ${c}) is land nobody has seen: island ${count} starts here. Now flood it (DFS) so it is not counted again.`)
      const stack = [[r, c]]
      let size = 1
      while (stack.length > 0) {
        const [cr, cc] = stack.pop()
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nr = cr + dr
          const nc = cc + dc
          if (ISLANDS[nr]?.[nc] === 1 && owner[nr][nc] === null) {
            owner[nr][nc] = island
            size++
            stack.push([nr, nc])
            snap([r, c], [nr, nc], `(${nr}, ${nc}) touches (${cr}, ${cc}): it is part of island ${count}.`)
          }
        }
      }
      snap([r, c], null, `No more land touches island ${count}: it has ${size} cell${size > 1 ? 's' : ''}. Continue the scan.`, true)
    }
  }
  snap(null, null, `Scan finished: ${count} islands. Each cell was scanned once and flooded at most once: O(rows × cols).`)
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório: desafios de múltipla escolha.

export const CHALLENGES = [
  {
    title: 'BFS order',
    trace: TRACES.bfsLab,
    question: 'In which order does BFS visit the vertices?',
    options: ['0 1 4 2 3', '0 1 2 3 4', '0 4 3 1 2', '0 1 3 4 2'],
    answer: '0 1 4 2 3',
    hint: 'BFS finishes all neighbors of 0 before going one step further.',
    explanation: '0 first, then both of its neighbors 1 and 4, then the vertices two edges away, 2 and 3.',
  },
  {
    title: 'DFS order',
    trace: TRACES.dfsLab,
    question: 'In which order does DFS mark the vertices as seen?',
    options: ['0 1 4 2 3', '0 1 2 3 4', '0 4 3 1 2', '0 1 3 2 4'],
    answer: '0 1 2 3 4',
    hint: 'DFS jumps into the first unseen neighbor right away.',
    explanation: '0 → 1 → 2 is a dead end, back to 1 → 3 → 4.',
  },
  {
    title: 'Shortest path',
    trace: TRACES.pathLab,
    question: 'What does shortestPath(graph, 2, 4) return?',
    options: ['1', '2', '3', '4'],
    answer: '3',
    hint: 'Watch dist[4] when it is first set.',
    explanation: '2 → 1 → 0 → 4 (or 2 → 1 → 3 → 4): 3 edges.',
  },
  {
    title: 'Islands on a diagonal',
    trace: TRACES.islandsLab,
    question: 'What does numIslands return?',
    options: ['1', '2', '3', '9'],
    answer: '3',
    hint: 'sink only moves up, down, left and right.',
    explanation: 'diagonal cells are not neighbors, so each 1 is its own island.',
  },
  {
    title: 'Counting components',
    trace: TRACES.componentsLab,
    question: 'What does countComponents return?',
    options: ['1', '2', '3', '6'],
    answer: '2',
    hint: 'count only grows when the loop finds a vertex nobody reached.',
    explanation: '{0, 1, 2} and {3, 4, 5}: two groups with no edge between them.',
  },
  {
    title: 'Cost of BFS',
    trace: TRACES.costLab,
    question: 'For a graph with V vertices and E edges, what does BFS cost?',
    options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V × E)'],
    answer: 'O(V + E)',
    hint: 'Count how often a vertex enters the queue and how often an edge is checked.',
    explanation: 'each vertex enters the queue once (V), and each edge is checked once from each end (2E).',
  },
]
