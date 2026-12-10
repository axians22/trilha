import { useDuration } from '../dsa/player.jsx'

// Desenho de nós e arestas em SVG (árvores, grafos e heaps). As posições vêm
// prontas (unidades do viewBox), então o desenho escala com a largura da caixa.
// Cada cor é uma classe inteira: o Tailwind só gera classes escritas por extenso.

const NODE_TONES = {
  plain: { circle: 'fill-sky-50 stroke-sky-400', text: 'fill-sky-900' },
  frontier: { circle: 'fill-amber-100 stroke-amber-500', text: 'fill-amber-900' },
  current: { circle: 'fill-pink-100 stroke-pink-500', text: 'fill-pink-900' },
  done: { circle: 'fill-emerald-100 stroke-emerald-500', text: 'fill-emerald-900' },
  special: { circle: 'fill-violet-100 stroke-violet-500', text: 'fill-violet-900' },
  indigo: { circle: 'fill-indigo-100 stroke-indigo-500', text: 'fill-indigo-900' },
  dim: { circle: 'fill-slate-50 stroke-slate-300', text: 'fill-slate-400' },
}

const EDGE_TONES = {
  plain: 'stroke-slate-300',
  active: 'stroke-pink-500',
  done: 'stroke-emerald-500',
  special: 'stroke-violet-500',
  frontier: 'stroke-amber-500',
  dim: 'stroke-slate-200',
}

const ARROW_TONES = {
  plain: 'fill-slate-400',
  active: 'fill-pink-500',
  done: 'fill-emerald-500',
  special: 'fill-violet-500',
  frontier: 'fill-amber-500',
  dim: 'fill-slate-200',
}

// nodes: [{ id, label, x, y, tone, badge }]; edges: [{ from, to, tone }].
// `badge` é um texto curto embaixo do nó (nível, altura, índice…).
export function NodeDiagram({ width, height, nodes, edges, directed = false, radius = 14, label = 'Diagram', className = 'max-w-xs' }) {
  const duration = useDuration(450)
  const at = Object.fromEntries(nodes.map((node) => [String(node.id), node]))
  return (
    // Um desenho de SVG com nome: role="img" é o certo aqui (não há tag <img> para SVG inline).
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <svg viewBox={`0 0 ${width} ${height}`} className={`mx-auto block h-auto w-full ${className}`} role="img" aria-label={label}>
      {edges.map((edge) => {
        const a = at[String(edge.from)]
        const b = at[String(edge.to)]
        if (!a || !b) return null
        const tone = edge.tone ?? 'plain'
        const strong = tone !== 'plain' && tone !== 'dim'
        // A seta para no contorno do nó de destino, não no centro.
        const dx = b.x - a.x
        const dy = b.y - a.y
        const length = Math.hypot(dx, dy) || 1
        const ux = dx / length
        const uy = dy / length
        const endX = directed ? b.x - ux * (radius + 2) : b.x
        const endY = directed ? b.y - uy * (radius + 2) : b.y
        const head = `${endX},${endY} ${endX - ux * 8 - uy * 4},${endY - uy * 8 + ux * 4} ${endX - ux * 8 + uy * 4},${endY - uy * 8 - ux * 4}`
        return (
          <g key={`${edge.from}-${edge.to}`}>
            <line
              x1={a.x}
              y1={a.y}
              x2={endX}
              y2={endY}
              className={`${EDGE_TONES[tone]} transition-colors`}
              strokeWidth={strong ? 3 : 1.8}
              strokeDasharray={tone === 'dim' ? '4 3' : undefined}
              style={{ transitionDuration: duration }}
            />
            {directed && <polygon points={head} className={ARROW_TONES[tone]} />}
          </g>
        )
      })}
      {nodes.map((node) => {
        const tone = NODE_TONES[node.tone ?? 'plain']
        return (
          <g
            key={node.id}
            style={{ transform: `translate(${node.x}px, ${node.y}px)`, transition: `transform ${duration}` }}
          >
            <circle r={radius} className={`${tone.circle} transition-colors`} strokeWidth="2" style={{ transitionDuration: duration }} />
            <text y="4" textAnchor="middle" className={`${tone.text} font-mono text-[12px] font-semibold`}>
              {node.label}
            </text>
            {node.badge !== undefined && node.badge !== null && (
              <text y={radius + 11} textAnchor="middle" className="fill-slate-500 font-mono text-[9px] font-semibold">
                {node.badge}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

const CHIP_TONES = {
  amber: 'border-amber-400 bg-amber-100 text-amber-900',
  emerald: 'border-emerald-500 bg-emerald-100 text-emerald-900',
  pink: 'border-pink-400 bg-pink-100 text-pink-900',
  sky: 'border-sky-300 bg-sky-100 text-sky-900',
  violet: 'border-violet-400 bg-violet-100 text-violet-900',
  slate: 'border-slate-300 bg-white text-slate-700',
}

// Uma lista desenhada em casinhas (fila, pilha, visitados, saída…).
export function ListBox({ label, items, tone = 'amber', empty = 'empty' }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[11px] font-semibold whitespace-nowrap text-slate-600">{label}</p>
      <div className="flex min-h-6 flex-wrap gap-1">
        {items.length === 0 ? (
          <span className="text-xs text-slate-400">{empty}</span>
        ) : (
          items.map((item, index) => (
            <span key={index} className={`rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold whitespace-nowrap ${CHIP_TONES[tone]}`}>
              {item}
            </span>
          ))
        )}
      </div>
    </div>
  )
}

const LEGEND_TONES = {
  plain: 'border-sky-400 bg-sky-50',
  frontier: 'border-amber-500 bg-amber-100',
  current: 'border-pink-500 bg-pink-100',
  done: 'border-emerald-500 bg-emerald-100',
  special: 'border-violet-500 bg-violet-100',
  indigo: 'border-indigo-500 bg-indigo-100',
  dim: 'border-slate-300 bg-slate-50',
}

// Legenda das cores dos nós: items = [[tom, texto]].
export function Legend({ items }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
      {items.map(([tone, text]) => (
        <span key={text} className="inline-flex items-center gap-1 whitespace-nowrap">
          <span className={`inline-block size-3 rounded-full border-2 ${LEGEND_TONES[tone]}`} />
          {text}
        </span>
      ))}
    </div>
  )
}

// Desenho à esquerda e listas à direita; no celular, as listas descem.
export function Split({ figure, side }) {
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0">{figure}</div>
      <div className="min-w-0 space-y-2">{side}</div>
    </div>
  )
}
