import { Globe, Router, Server, User, Pc } from '../icons.jsx'
import { Box, Hub, QA, Quiz, Quote, Table, TopicList } from '../ui.jsx'
import { CodeTracer } from '../dsa/player.jsx'
import { ChoiceLab, Recognize } from '../dsa/ui.jsx'
import { AdjacencyAnimation, ComponentsAnimation, GraphBfsAnimation, GraphDfsAnimation, IslandsAnimation, ShortestPathAnimation } from './figures.jsx'
import { CHALLENGES, TRACES } from './logic.js'

// Capítulos do estudo de grafos: a ideia com uma analogia, a animação, o código
// rodando linha a linha e como reconhecer o padrão. O último é o laboratório.

const code = 'rounded bg-slate-100 px-1 font-mono text-[13px] sm:whitespace-nowrap'

const HUB = [
  [User, 'People'],
  [Router, 'Networks'],
  [Globe, 'Maps'],
  [Server, 'Services'],
  [Pc, 'Links'],
]

const TOPICS = [
  ['Vertices, edges and adjacency lists', 'basics'],
  ['Breadth-first search', 'bfs'],
  ['Depth-first search', 'dfs'],
  ['Shortest path with BFS', 'shortest-path'],
  ['Grids and number of islands', 'grids'],
  ['Connected components', 'components'],
  ['Practice lab', 'lab'],
]

export function Cover() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm font-medium text-sky-600">Learn · Build · Grow</p>
        <p className="mt-2 text-lg font-semibold text-slate-600">Data Structures & Algorithms</p>
        <p className="text-4xl font-black tracking-tight sm:text-5xl">
          <span className="text-amber-500">GRAPHS</span> <span className="text-slate-800">BFS & DFS</span>
        </p>
        <p className="mx-auto mt-3 inline-block rounded-md bg-pink-100 px-3 py-1 text-sm font-medium text-pink-900">
          Concepts | Animations | Code | Practice
        </p>
        <p className="mt-2 text-sm text-slate-500">Things and the connections between them: how to explore, measure and group them</p>
      </div>

      <Hub items={HUB}>
        <span className="font-mono text-2xl font-black text-indigo-600">V + E</span>
        <span className="font-mono text-[10px] whitespace-nowrap text-slate-500">vertices · edges</span>
      </Hub>

      <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
        <TopicList topics={TOPICS} />
        <div className="space-y-4">
          <Quote>A tree is a graph with rules. Drop the rules, add a visited set, and the same BFS and DFS still work.</Quote>
          <p className="text-center font-mono text-sm text-slate-500">O(V + E)</p>
        </div>
      </div>
    </div>
  )
}

export function Basics() {
  return (
    <>
      <QA core n={1} q="What is a graph?">
        <p>
          A graph is a set of <strong>vertices</strong> (also called nodes) and <strong>edges</strong> that connect pairs of them. Cities and roads,
          people and friendships, web pages and links, computers and cables: all graphs.
        </p>
        <p>
          A tree is a special graph: connected, with no cycles and one root. A general graph can have cycles, isolated vertices and several separate
          pieces, so the code must be a bit more careful.
        </p>
      </QA>
      <QA core n={2} q="Directed or undirected?">
        <Table
          tone="blue"
          columns={['Kind', 'Edge means', 'Example']}
          rows={[
            ['Undirected', 'a two-way link: a — b', 'Friendship, a road both ways'],
            ['Directed', 'a one-way link: a → b', 'Following someone, a one-way street'],
          ]}
        />
      </QA>
      <QA core n={3} q="How do I store a graph in code?">
        <p>
          The usual way is an <strong>adjacency list</strong>: for each vertex, a list of its neighbors. With vertices numbered 0 to n − 1, that is
          just an array of arrays: <code className={code}>graph[v]</code> is the list of neighbors of v.
        </p>
        <p>
          Problems usually give you the edges as pairs, like <code className={code}>[[0, 1], [0, 2]]</code>. The first step is turning those pairs
          into the list. For an undirected graph, each pair goes in twice, once per direction.
        </p>
      </QA>
      <AdjacencyAnimation />
      <CodeTracer trace={TRACES.buildGraph} title="Build the adjacency list, line by line" />
      <QA n={4} q="Why not a matrix?">
        <p>
          An adjacency matrix is an n × n grid of true/false. It answers &quot;is there an edge a — b?&quot; in O(1), but always uses O(V²) memory, even
          when there are few edges. The list uses O(V + E) and lets you walk the neighbors of a vertex directly, which is what BFS and DFS need.
        </p>
      </QA>
      <Recognize
        signs={['Things plus connections between them', 'Input given as pairs: edges, prerequisites, flights', 'Words like network, route, depends on, reachable']}
        examples={['Social networks and maps', 'Course prerequisites (LeetCode 207)', 'Package dependencies, network routing']}
      />
    </>
  )
}

export function Bfs() {
  return (
    <>
      <QA core n={5} q="How does BFS work on a graph?">
        <p>
          Exactly like level order on a tree: a <strong>queue</strong>, take from the front, add neighbors at the back. The new piece is the
          <strong> visited set</strong>. A graph can have cycles, so without it you would go round and round forever.
        </p>
        <p>
          Picture a drop of ink on paper: it spreads to everything 1 step away, then 2 steps, then 3. The visited set is the ink: a place that is
          already colored is not colored again.
        </p>
      </QA>
      <GraphBfsAnimation />
      <QA n={6} q="When do I mark a vertex as visited?">
        <p>
          When it <strong>enters the queue</strong>, not when it leaves. If you wait until it leaves, the same vertex can be added to the queue
          several times by different neighbors before its turn comes.
        </p>
      </QA>
      <CodeTracer trace={TRACES.bfs} title="BFS on a graph, line by line" />
      <QA core n={7} q="Why is it O(V + E)?">
        <p>
          Each vertex enters and leaves the queue once: that is V. When a vertex leaves, you walk its neighbor list; added up over all vertices, the
          lists hold 2E entries (each edge appears in two lists). So the total is O(V + E) time, and O(V) extra space for the queue and the set.
        </p>
      </QA>
      <Recognize
        signs={['Explore everything reachable from a start', 'Need the nearest something, or the fewest steps', 'Spread step by step: rot, fire, infection']}
        examples={['LeetCode 994: Rotting Oranges', 'LeetCode 127: Word Ladder', 'Friends of friends in a social network']}
      />
    </>
  )
}

export function Dfs() {
  return (
    <>
      <QA core n={8} q="How does DFS work on a graph?">
        <p>
          DFS picks one neighbor and <strong>goes deeper immediately</strong>, before looking at the other neighbors. When it reaches a vertex with
          no new neighbors, it backs up one step and tries the next option. Like exploring a maze and marking every corridor you have walked.
        </p>
        <p>
          The recursive version is very short: mark the vertex as seen, then call dfs on each neighbor that is not seen yet. The call stack remembers
          the way back.
        </p>
      </QA>
      <GraphDfsAnimation />
      <CodeTracer trace={TRACES.dfs} title="Recursive DFS, line by line (watch the call level)" />
      <QA n={9} q="BFS or DFS?">
        <Table
          tone="purple"
          columns={['', 'BFS', 'DFS']}
          rows={[
            ['Structure', 'Queue', 'Stack (or recursion)'],
            ['Visit order', 'By distance from the start', 'One branch to the end, then back'],
            ['Shortest path?', 'Yes, in unweighted graphs', 'No'],
            ['Good for', 'Nearest, fewest steps, levels', 'Reachability, cycles, components, paths'],
            ['Cost', 'O(V + E)', 'O(V + E)'],
          ]}
        />
      </QA>
      <Box tone="pink" title="Common mistake">
        <p>
          Deep recursion on a big graph can overflow the call stack (a chain of 100,000 vertices means 100,000 nested calls). For huge inputs, write
          DFS with your own array as a stack: push the start, then pop, mark and push its unseen neighbors in a loop.
        </p>
      </Box>
      <Recognize
        signs={['Is there any path from a to b?', 'Explore a whole region or group', 'Detect a cycle, or order tasks by dependency']}
        examples={['LeetCode 133: Clone Graph', 'LeetCode 207: Course Schedule (cycle check)', 'Solving a maze or a puzzle']}
      />
    </>
  )
}

export function ShortestPath() {
  return (
    <>
      <QA core n={10} q="Why does BFS find the shortest path?">
        <p>
          In an <strong>unweighted</strong> graph (every edge costs the same), BFS visits vertices in order of distance: all at distance 1, then all
          at distance 2, and so on. So the first time it reaches a vertex, no shorter route can exist: any shorter route would have been explored
          earlier.
        </p>
        <p>
          Keep a <code className={code}>dist</code> array. When a vertex is discovered from v, its distance is <code className={code}>dist[v] + 1</code>.
          To get the path itself, also store where each vertex came from and walk back from the target.
        </p>
      </QA>
      <ShortestPathAnimation />
      <CodeTracer trace={TRACES.shortestPath} title="Shortest path with BFS, line by line" />
      <Box tone="pink" title="Common mistake">
        <p>
          Using DFS for the shortest path. DFS finds <em>a</em> path, not the shortest: in this graph it reaches 4 through 0 → 1 → 3 → 2 → 4 (4 edges),
          while BFS finds 0 → 2 → 4 (2 edges). And if edges have different weights (km, minutes), BFS is not enough: use Dijkstra.
        </p>
      </Box>
      <Recognize
        signs={['Minimum number of moves, steps or hops', 'All moves cost the same', 'A start and a target']}
        examples={['LeetCode 1091: Shortest Path in a Binary Matrix', 'Fewest moves for a knight on a chessboard', 'Degrees of separation between two people']}
      />
    </>
  )
}

export function Grids() {
  return (
    <>
      <QA core n={11} q="How is a grid a graph?">
        <p>
          Every cell is a vertex, and its neighbors are the cells <strong>up, down, left and right</strong>. You never build an adjacency list: the
          neighbors of <code className={code}>(r, c)</code> are computed on the fly, and you just check that they are inside the grid.
        </p>
        <p>The same BFS and DFS work unchanged. A grid with R rows and C columns has R × C vertices and at most 4 edges each, so the cost is O(R × C).</p>
      </QA>
      <QA core n={12} q="How do I count islands (LeetCode 200)?">
        <p>
          Scan the grid cell by cell. When you find land that nobody has counted, that is a <strong>new island</strong>: add 1, then flood it with DFS
          (or BFS) so every connected land cell is marked. The flood guarantees the rest of that island is never counted again.
        </p>
        <p>Think of a satellite photo: each time you put your finger on unmarked land, you color that whole island before moving on.</p>
      </QA>
      <IslandsAnimation />
      <CodeTracer trace={TRACES.numIslands} title="numIslands, line by line (the grid changes as cells are erased)" />
      <Box tone="pink" title="Common mistake">
        <p>
          Counting diagonal cells as neighbors. LeetCode 200 uses 4 directions, so two cells that only touch at a corner belong to different islands.
          On LeetCode the grid holds the characters <code className={code}>&apos;1&apos;</code> and <code className={code}>&apos;0&apos;</code>, not
          numbers: compare with the right type.
        </p>
      </Box>
      <Recognize
        signs={['A 2D grid of cells', 'Regions, areas, rooms, islands, flood fill', 'Moves to the 4 neighbors of a cell']}
        examples={['LeetCode 200: Number of Islands', 'LeetCode 733: Flood Fill', 'LeetCode 695: Max Area of Island']}
      />
    </>
  )
}

export function Components() {
  return (
    <>
      <QA core n={13} q="What is a connected component?">
        <p>
          A <strong>connected component</strong> is a group of vertices where every vertex can reach every other, and nothing outside the group is
          connected to it. Islands are components of a grid. A friend network split into groups that do not know each other has one component per
          group.
        </p>
        <p>
          The count works like the islands: go through every vertex; when you find one that no search has reached, start a new search from it and
          add 1. Each search marks one whole component.
        </p>
      </QA>
      <ComponentsAnimation />
      <CodeTracer trace={TRACES.countComponents} title="Count the components (DFS with an explicit stack)" />
      <QA n={14} q="Why is the total still O(V + E)?">
        <p>
          Many searches run, but every vertex is marked once and never searched again. Across all searches, each vertex is popped once and each edge
          is looked at from its two ends. The outer loop adds V checks. In total: O(V + E).
        </p>
      </QA>
      <Recognize
        signs={['How many groups, networks or provinces', 'Are all vertices connected?', 'Outer loop over vertices, search from each unseen one']}
        examples={['LeetCode 547: Number of Provinces', 'LeetCode 323: Number of Connected Components', 'Finding clusters in a network']}
      />
    </>
  )
}

const QUIZ = [
  { question: 'Which data structure does BFS use?', answers: ['queue', 'a queue', 'fifo'], hint: 'one word' },
  { question: 'Time complexity of BFS or DFS on an adjacency list?', answers: ['O(V + E)', 'O(V+E)', 'V + E', 'V+E', 'O(E + V)'], hint: 'e.g. O(n)' },
  { question: 'In LeetCode 200, how many neighbors does a cell have at most?', answers: ['4', 'four'], hint: 'a number' },
  { question: 'Which search finds the shortest path in an unweighted graph?', answers: ['BFS', 'breadth first search', 'breadth-first search'], hint: 'BFS or DFS' },
]

export function Lab() {
  return (
    <>
      <QA n={15} q="How does the lab work?">
        <p>
          Six short challenges on small graphs and grids. Run each code line by line, watch the queue, the stack or the grid change, and answer the
          question. Tip: draw the graph on paper from the edge list before you start.
        </p>
      </QA>
      <ChoiceLab challenges={CHALLENGES} />
      <Quiz items={QUIZ} title="Quick review: type the answer" />
    </>
  )
}
