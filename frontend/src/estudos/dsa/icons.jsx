// Ícones dos estudos de Data Structures & Algorithms, no mesmo traço dos ícones de
// resumos/icons.jsx: preenchimento colorido com contorno slate, viewBox 48×48.

const OUTLINE = 'stroke-slate-700'

function Svg({ className, children }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

// Big O: eixos com as curvas de crescimento.
export function BigOIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="5" y="5" width="38" height="38" rx="7" className={`fill-white ${OUTLINE}`} />
      <path d="M11 11v26h26" className={OUTLINE} strokeWidth="2.4" />
      <path d="M13 35h22" className="stroke-emerald-500" strokeWidth="2.6" />
      <path d="M13 35L35 19" className="stroke-sky-500" strokeWidth="2.6" />
      <path d="M13 35c10 0 16-8 19-22" className="stroke-rose-500" strokeWidth="2.6" />
    </Svg>
  )
}

// Hash map: a chave cai direto no seu balde.
export function HashMapIcon({ className }) {
  return (
    <Svg className={className}>
      {[8, 18, 28, 38].map((y, i) => (
        <rect key={y} x="22" y={y - 4} width="20" height="8" rx="2" className={`${i === 2 ? 'fill-violet-400' : 'fill-violet-100'} ${OUTLINE}`} />
      ))}
      <circle cx="10" cy="14" r="5" className="fill-amber-400 stroke-amber-700" />
      <path d="M14 17l7 9" className="stroke-violet-600" strokeWidth="2.6" />
      <path d="M16 27h5v-5" className="stroke-violet-600" strokeWidth="2.6" />
    </Svg>
  )
}

// Two pointers: duas setas que andam das pontas para o meio.
export function TwoPointersIcon({ className }) {
  return (
    <Svg className={className}>
      {[4, 12, 20, 28, 36].map((x, i) => (
        <rect key={x} x={x} y="24" width="8" height="10" rx="1.5" className={`${i === 0 || i === 4 ? 'fill-sky-400' : 'fill-white'} ${OUTLINE}`} />
      ))}
      <path d="M8 10v10M5 17l3 3 3-3" className="stroke-sky-700" strokeWidth="2.6" />
      <path d="M40 10v10M37 17l3 3 3-3" className="stroke-sky-700" strokeWidth="2.6" />
      <path d="M14 41h8M26 41h8M19 38l3 3-3 3M29 38l-3 3 3 3" className="stroke-slate-400" />
    </Svg>
  )
}

// Sliding window: a moldura que desliza sobre a fileira.
export function SlidingWindowIcon({ className }) {
  return (
    <Svg className={className}>
      {[4, 12, 20, 28, 36].map((x, i) => (
        <rect key={x} x={x} y="20" width="8" height="10" rx="1.5" className={`${i >= 1 && i <= 3 ? 'fill-emerald-200' : 'fill-white'} ${OUTLINE}`} />
      ))}
      <rect x="10" y="16" width="28" height="18" rx="3" className="stroke-emerald-600" strokeWidth="2.8" />
      <path d="M18 41h14M28 38l4 3-4 3" className="stroke-emerald-700" strokeWidth="2.4" />
    </Svg>
  )
}

// Stack: pratos empilhados e o topo saindo.
export function StackIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="10" y="34" width="28" height="8" rx="2" className={`fill-amber-200 ${OUTLINE}`} />
      <rect x="10" y="25" width="28" height="8" rx="2" className={`fill-amber-200 ${OUTLINE}`} />
      <rect x="10" y="16" width="28" height="8" rx="2" className={`fill-amber-400 ${OUTLINE}`} />
      <path d="M24 12V4M20 8l4-4 4 4" className="stroke-amber-700" strokeWidth="2.6" />
    </Svg>
  )
}

// Binary search: a lupa sobre a metade que sobra.
export function BinarySearchIcon({ className }) {
  return (
    <Svg className={className}>
      {[4, 12, 20, 28, 36].map((x, i) => (
        <rect key={x} x={x} y="8" width="8" height="10" rx="1.5" className={`${i < 2 ? 'fill-slate-200' : 'fill-white'} ${OUTLINE}`} />
      ))}
      <path d="M24 5v16" className="stroke-rose-500" strokeWidth="2.4" strokeDasharray="2 3" />
      <circle cx="30" cy="30" r="8" className="fill-sky-100 stroke-sky-700" strokeWidth="3" />
      <path d="M36 36l7 7" className="stroke-sky-700" strokeWidth="4" />
    </Svg>
  )
}

// Linked list: nós ligados por setas até o null.
export function LinkedListIcon({ className }) {
  return (
    <Svg className={className}>
      {[9, 24].map((x) => (
        <g key={x}>
          <circle cx={x} cy="24" r="6" className={`fill-sky-300 ${OUTLINE}`} />
          <path d={`M${x + 7} 24h6M${x + 10} 21l3 3-3 3`} className={OUTLINE} strokeWidth="2.2" />
        </g>
      ))}
      <circle cx="39" cy="24" r="6" className={`fill-sky-500 ${OUTLINE}`} />
      <path d="M33 38h12" className="stroke-slate-400" strokeWidth="2.4" />
    </Svg>
  )
}

const TREE_EDGES = 'M24 12L13 24M24 12l11 12M13 24l-6 12M13 24l6 12'

// Trees: raiz, filhos e folhas.
export function TreeIcon({ className }) {
  return (
    <Svg className={className}>
      <path d={TREE_EDGES} className={OUTLINE} strokeWidth="2.2" />
      <circle cx="24" cy="11" r="6" className={`fill-emerald-500 ${OUTLINE}`} />
      <circle cx="13" cy="24" r="5" className={`fill-emerald-300 ${OUTLINE}`} />
      <circle cx="35" cy="24" r="5" className={`fill-emerald-300 ${OUTLINE}`} />
      <circle cx="7" cy="37" r="4.5" className={`fill-emerald-100 ${OUTLINE}`} />
      <circle cx="19" cy="37" r="4.5" className={`fill-emerald-100 ${OUTLINE}`} />
    </Svg>
  )
}

// Graphs: vértices com arestas cruzadas, sem hierarquia.
export function GraphIcon({ className }) {
  const nodes = [
    [10, 12],
    [36, 9],
    [40, 32],
    [21, 38],
    [22, 22],
  ]
  return (
    <Svg className={className}>
      <path d="M10 12l12 10 14-13M22 22l18 10M22 22l-1 16M10 12l11 26M21 38l19-6" className={OUTLINE} strokeWidth="2" />
      {nodes.map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" className={`${i === 4 ? 'fill-indigo-500' : 'fill-indigo-200'} ${OUTLINE}`} />
      ))}
    </Svg>
  )
}

// Heap: o menor sempre no topo da pirâmide.
export function HeapIcon({ className }) {
  return (
    <Svg className={className}>
      <path d={TREE_EDGES} className={OUTLINE} strokeWidth="2.2" />
      <circle cx="24" cy="11" r="7" className="fill-rose-500 stroke-rose-800" />
      <path d="M22 9l2-2 2 2M24 7v8" className="stroke-white" strokeWidth="2" />
      <circle cx="13" cy="24" r="5" className={`fill-rose-200 ${OUTLINE}`} />
      <circle cx="35" cy="24" r="5" className={`fill-rose-200 ${OUTLINE}`} />
      <circle cx="7" cy="37" r="4.5" className={`fill-rose-100 ${OUTLINE}`} />
      <circle cx="19" cy="37" r="4.5" className={`fill-rose-100 ${OUTLINE}`} />
    </Svg>
  )
}

// Backtracking: escolhe um caminho, bate no fim e volta.
export function BacktrackingIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M8 40V28l10-10M18 18l10-10M18 18l14 6" className={OUTLINE} strokeWidth="2.4" />
      <circle cx="8" cy="40" r="3.5" className={`fill-violet-400 ${OUTLINE}`} />
      <circle cx="18" cy="18" r="3.5" className={`fill-violet-400 ${OUTLINE}`} />
      <circle cx="28" cy="8" r="3.5" className={`fill-emerald-400 ${OUTLINE}`} />
      <path d="M34 22l6 6M40 22l-6 6" className="stroke-rose-500" strokeWidth="3" />
      <path d="M38 34c-4 6-14 6-17-2M21 32l-1 5M21 32l4 3" className="stroke-violet-600" strokeWidth="2.4" />
    </Svg>
  )
}

// Dynamic programming: a tabela preenchida célula a célula.
export function DynamicProgrammingIcon({ className }) {
  const cells = []
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const filled = row + col < 3
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={7 + col * 12}
          y={7 + row * 12}
          width="10"
          height="10"
          rx="2"
          className={`${row + col === 2 ? 'fill-amber-400' : filled ? 'fill-amber-200' : 'fill-white'} ${OUTLINE}`}
        />,
      )
    }
  return (
    <Svg className={className}>
      {cells}
      <path d="M17 36l6-6M23 30v5M23 30h-5" className="stroke-amber-700" strokeWidth="2.2" />
    </Svg>
  )
}

export const DSA_ICONS = {
  'big-o-notation': BigOIcon,
  'hash-map-and-set': HashMapIcon,
  'two-pointers': TwoPointersIcon,
  'sliding-window': SlidingWindowIcon,
  stack: StackIcon,
  'binary-search': BinarySearchIcon,
  'linked-list': LinkedListIcon,
  trees: TreeIcon,
  graphs: GraphIcon,
  heap: HeapIcon,
  backtracking: BacktrackingIcon,
  'dynamic-programming': DynamicProgrammingIcon,
}
