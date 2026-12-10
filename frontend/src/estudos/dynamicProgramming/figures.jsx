import { useMemo } from 'react'
import { fibTableSteps, fibTree, gridSteps, knapsackSteps, robSteps, stairsSteps } from './logic.js'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { ArrayView } from '../dsa/ui.jsx'

// Animações do estudo de programação dinâmica: a árvore de chamadas (com as
// repetições marcadas), o memo cortando a árvore e as tabelas preenchidas célula
// a célula, com as células usadas pela recorrência acesas.

const NODE_W = 40
const NODE_H = 20

// Cores dos nós e das células (classes inteiras: o Tailwind só gera classes escritas por extenso).
const NODE_TONES = {
  current: { box: 'fill-pink-100 stroke-pink-500', text: 'fill-pink-900' },
  repeat: { box: 'fill-amber-100 stroke-amber-500', text: 'fill-amber-900' },
  hit: { box: 'fill-emerald-100 stroke-emerald-500', text: 'fill-emerald-900' },
  done: { box: 'fill-sky-50 stroke-sky-400', text: 'fill-sky-900' },
  open: { box: 'fill-white stroke-slate-300', text: 'fill-slate-600' },
}

const CELL_TONES = {
  plain: 'border-sky-300 bg-sky-100 text-sky-900',
  base: 'border-slate-300 bg-slate-100 text-slate-500',
  done: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  dim: 'border-slate-200 bg-white text-slate-300',
  active: 'border-pink-500 bg-pink-100 text-pink-900 scale-110',
  window: 'border-violet-500 bg-violet-100 text-violet-900',
  warn: 'border-amber-500 bg-amber-100 text-amber-900',
  path: 'border-emerald-600 bg-emerald-200 text-emerald-950',
}

function CallTree({ tree, step }) {
  const duration = useDuration(300)
  const { nodes, layout } = tree
  const toneOf = (node) => {
    if (node.id === step.current) return 'current'
    if (node.hit) return 'hit'
    if (node.repeat) return 'repeat'
    return node.id in step.values ? 'done' : 'open'
  }
  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="mx-auto w-full min-w-[520px] select-none" aria-hidden="true">
      {nodes.slice(1).map((node) => {
        const from = layout.points[node.parent]
        const to = layout.points[node.id]
        return (
          <line
            key={`edge-${node.id}`}
            x1={from.x}
            y1={from.y + NODE_H / 2}
            x2={to.x}
            y2={to.y - NODE_H / 2}
            className={`transition-opacity ${node.hit ? 'stroke-emerald-400' : node.repeat ? 'stroke-amber-400' : 'stroke-slate-300'}`}
            strokeWidth="1.4"
            style={{ opacity: node.id < step.shown ? 1 : 0, transitionDuration: duration }}
          />
        )
      })}
      {nodes.map((node) => {
        const { x, y } = layout.points[node.id]
        const tone = NODE_TONES[toneOf(node)]
        const value = step.values[node.id]
        return (
          <g key={node.id} className="transition-opacity" style={{ opacity: node.id < step.shown ? 1 : 0, transitionDuration: duration }}>
            <rect x={x - NODE_W / 2} y={y - NODE_H / 2} width={NODE_W} height={NODE_H} rx="6" className={tone.box} strokeWidth={node.id === step.current ? 2 : 1.2} />
            <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10.5" className={`font-mono font-semibold ${tone.text}`}>
              {node.label}
            </text>
            {value !== undefined && (
              <text x={x + NODE_W / 2 + 3} y={y - 6} fontSize="9.5" className="fill-indigo-600 font-mono font-bold">
                ={value}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Legend({ items }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
      {items.map(([className, label]) => (
        <span key={label} className="flex items-center gap-1.5 whitespace-nowrap">
          <span className={`size-3 rounded border ${className}`} />
          {label}
        </span>
      ))}
    </div>
  )
}

function Formula({ children }) {
  return (
    <p className="text-center">
      <span className="inline-block rounded-md border border-violet-200 bg-violet-50 px-2 py-1 font-mono text-xs whitespace-nowrap text-violet-900">
        {children}
      </span>
    </p>
  )
}

// Capítulo 1: fib(5) sem memória, com as chamadas repetidas em âmbar.
export function NaiveTreeAnimation() {
  const tree = useMemo(() => fibTree(5), [])
  const player = usePlayer(tree.steps, { slow: 1900, fast: 700 })
  const step = player.step
  return (
    <Stage title="fib(5) without memory: the same questions again and again" player={player} counter={step.calls} counterLabel="calls">
      <div className="space-y-2">
        <CallTree tree={tree} step={step} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Legend
            items={[
              ['border-pink-500 bg-pink-100', 'running now'],
              ['border-amber-500 bg-amber-100', 'repeated work'],
              ['border-sky-400 bg-sky-50', 'returned'],
            ]}
          />
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold whitespace-nowrap text-amber-900">repeated: {step.repeats}</span>
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 2: o memo corta a árvore; depois a mesma conta vira uma tabela.
export function MemoAnimation() {
  const data = useMemo(() => {
    const tree = fibTree(5, { memo: true })
    const table = fibTableSteps(5).map((step) => ({ ...step, mode: 'table', label: 'bottom-up table' }))
    return { tree, steps: [...tree.steps.map((step) => ({ ...step, mode: 'memo', label: 'top-down with memo' })), ...table] }
  }, [])
  const player = usePlayer(data.steps, { slow: 2000, fast: 700 })
  const step = player.step
  return (
    <Stage
      title="Same fib(5), two fixes: a memo, then a table"
      player={player}
      counter={step.mode === 'memo' ? step.calls : step.cells.filter((cell) => cell.tone !== 'dim').length}
      counterLabel={step.mode === 'memo' ? 'calls' : 'cells filled'}
    >
      {step.mode === 'memo' ? (
        <div className="space-y-2">
          <CallTree tree={data.tree} step={step} />
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-600">memo</span>
            {step.memo.length === 0 && <span className="text-slate-400">empty</span>}
            {step.memo.map(([n, value]) => (
              <span key={n} className="rounded-md border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 font-mono whitespace-nowrap text-emerald-900">
                f({n}) = {value}
              </span>
            ))}
          </div>
          <Legend
            items={[
              ['border-pink-500 bg-pink-100', 'running now'],
              ['border-emerald-500 bg-emerald-100', 'answered by the memo'],
              ['border-sky-400 bg-sky-50', 'computed once'],
            ]}
          />
        </div>
      ) : (
        <div className="space-y-3 py-2">
          <ArrayView cells={step.cells} pointers={step.pointers} />
          <Formula>{step.formula}</Formula>
        </div>
      )}
    </Stage>
  )
}

// Capítulo 3: a escada desenhada e a tabela dp embaixo.
export function StairsAnimation() {
  const steps = useMemo(() => stairsSteps(5), [])
  const player = usePlayer(steps, { slow: 2600 })
  const duration = useDuration(400)
  const step = player.step
  const n = 5
  const size = 44
  // Degrau i: um bloco de altura i, da esquerda para a direita.
  return (
    <Stage title="Climbing stairs: each step adds the two steps below it" player={player}>
      <div className="space-y-3">
        <svg viewBox={`0 0 ${(n + 1) * size + 20} ${(n + 1) * 24 + 24}`} className="mx-auto h-40 select-none" aria-hidden="true">
          {Array.from({ length: n + 1 }, (_, i) => {
            const x = 10 + i * size
            const h = i * 24
            const y = (n + 1) * 24 + 4 - h
            const used = step.climber > 1 && (i === step.climber - 1 || i === step.climber - 2) && player.index < steps.length - 1
            const here = i === step.climber
            return (
              <g key={i}>
                {i > 0 && (
                  <rect
                    x={x}
                    y={y}
                    width={size}
                    height={h}
                    className={`transition-colors ${here ? 'fill-pink-200 stroke-pink-500' : used ? 'fill-violet-100 stroke-violet-400' : 'fill-slate-100 stroke-slate-300'}`}
                    strokeWidth="1.2"
                    style={{ transitionDuration: duration }}
                  />
                )}
                <text x={x + size / 2} y={y - 6} textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">
                  {i === 0 ? 'ground' : `step ${i}`}
                </text>
                {here && <circle cx={x + size / 2} cy={i === 0 ? y - 24 : y + 10} r="5" className="fill-pink-500" />}
              </g>
            )
          })}
        </svg>
        <ArrayView cells={step.cells} pointers={step.pointers} />
        <Formula>{step.formula}</Formula>
      </div>
    </Stage>
  )
}

// Tabela 2D com cabeçalhos de linha e coluna.
function GridView({ grid, rowHeads, colHeads, corner }) {
  const duration = useDuration(300)
  return (
    <table className="mx-auto border-separate border-spacing-1">
      {colHeads && (
        <thead>
          <tr>
            <th className="px-1 text-right font-mono text-[10px] font-medium whitespace-nowrap text-slate-400">{corner}</th>
            {colHeads.map((head) => (
              <th key={head} className="font-mono text-[10px] font-medium whitespace-nowrap text-slate-500">
                {head}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {grid.map((row, r) => (
          <tr key={r}>
            {rowHeads && <th className="pr-1 text-right font-mono text-[10px] font-medium whitespace-nowrap text-slate-500">{rowHeads[r]}</th>}
            {row.map((cell, c) => (
              <td key={c} className="p-0">
                <div
                  className={`flex h-9 min-w-9 items-center justify-center rounded-md border px-1 font-mono text-xs font-semibold whitespace-nowrap transition-all ${CELL_TONES[cell.tone]}`}
                  style={{ transitionDuration: duration }}
                >
                  {cell.value}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Capítulo 4: a mochila. Acima ("pular") em violeta, a célula de "levar" em âmbar.
export function KnapsackAnimation() {
  const data = useMemo(() => knapsackSteps(), [])
  const player = usePlayer(data.steps, { slow: 2800, fast: 1300 })
  const step = player.step
  return (
    <Stage title="0/1 knapsack: fill the table one cell at a time" player={player}>
      <div className="space-y-3">
        <GridView grid={step.grid} rowHeads={data.rowHeads} colHeads={Array.from({ length: data.cap + 1 }, (_, c) => `${c}`)} corner="cap →" />
        <Formula>{step.formula}</Formula>
        <Legend
          items={[
            ['border-pink-500 bg-pink-100', 'filling now'],
            ['border-violet-500 bg-violet-100', 'skip the item (above)'],
            ['border-amber-500 bg-amber-100', 'take it (above, minus its weight)'],
          ]}
        />
      </div>
    </Stage>
  )
}

// Capítulo 5: a grade de custos e a tabela dp lado a lado.
export function GridAnimation() {
  const data = useMemo(() => gridSteps(), [])
  const player = usePlayer(data.steps, { slow: 2600 })
  const step = player.step
  return (
    <Stage title="Minimum path sum: the cheapest way to reach every cell" player={player}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-center gap-6">
          <div className="space-y-1">
            <p className="text-center text-xs font-semibold text-slate-600">grid (cost of each cell)</p>
            <GridView grid={step.cost} />
          </div>
          <div className="space-y-1">
            <p className="text-center text-xs font-semibold text-slate-600">dp (cheapest total to get here)</p>
            <GridView grid={step.dp} />
          </div>
        </div>
        <Formula>{step.formula}</Formula>
      </div>
    </Stage>
  )
}

// Capítulo 6: a receita aplicada ao ladrão de casas.
export function RobAnimation() {
  const steps = useMemo(() => robSteps(), [])
  const player = usePlayer(steps, { slow: 2800 })
  const step = player.step
  return (
    <Stage title="House robber: state, recurrence, base cases, order" player={player}>
      <div className="space-y-3">
        <div className="space-y-1">
          <p className="text-center text-xs font-semibold text-slate-600">houses</p>
          <ArrayView size="sm" cells={step.houses} />
        </div>
        <div className="space-y-1">
          <p className="text-center text-xs font-semibold text-slate-600">dp (best total up to this house)</p>
          <ArrayView cells={step.cells} />
        </div>
        <Formula>{step.formula}</Formula>
      </div>
    </Stage>
  )
}
