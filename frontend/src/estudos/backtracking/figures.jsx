import { useMemo } from 'react'
import { binaryTree, combinationsTree, factorial, growthSteps, permutationsTree, pruningTree, subsetsTree } from './logic.js'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'

// Animações do estudo de backtracking. A árvore de decisão cresce galho por
// galho: o caminho atual fica rosa, as respostas registradas ficam verdes e os
// galhos podados aparecem tracejados em vermelho.

const NODE_H = 20
const nodeWidth = (label) => Math.max(30, label.length * 6.6 + 12)

// Cores de cada nó (classes inteiras: o Tailwind só gera classes escritas por extenso).
const NODE_TONES = {
  current: { box: 'fill-pink-100 stroke-pink-500', text: 'fill-pink-900' },
  path: { box: 'fill-pink-50 stroke-pink-300', text: 'fill-pink-800' },
  result: { box: 'fill-emerald-100 stroke-emerald-500', text: 'fill-emerald-900' },
  pruned: { box: 'fill-red-50 stroke-red-400', text: 'fill-red-700' },
  seen: { box: 'fill-white stroke-slate-300', text: 'fill-slate-600' },
}

function DecisionTree({ tree, step }) {
  const duration = useDuration(300)
  const { nodes, layout } = tree
  const onPath = new Set(step.path)
  const results = new Set(step.resultNodes)
  const toneOf = (node) => {
    if (node.id === step.current) return 'current'
    if (node.pruned) return 'pruned'
    if (onPath.has(node.id)) return 'path'
    if (results.has(node.id)) return 'result'
    return 'seen'
  }
  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="mx-auto w-full min-w-[540px] select-none" aria-hidden="true">
      {nodes.slice(1).map((node) => {
        const from = layout.points[node.parent]
        const to = layout.points[node.id]
        const visible = node.id < step.shown
        const hot = onPath.has(node.id)
        return (
          <g key={`edge-${node.id}`} className="transition-opacity" style={{ opacity: visible ? 1 : 0, transitionDuration: duration }}>
            <line
              x1={from.x}
              y1={from.y + NODE_H / 2}
              x2={to.x}
              y2={to.y - NODE_H / 2}
              className={node.pruned ? 'stroke-red-400' : hot ? 'stroke-pink-500' : 'stroke-slate-300'}
              strokeWidth={hot ? 2.5 : 1.3}
              strokeDasharray={node.pruned ? '4 3' : undefined}
            />
            <text
              x={(from.x + to.x) / 2}
              y={(from.y + to.y) / 2 + 3}
              textAnchor="middle"
              fontSize="10"
              className={`font-mono font-semibold ${node.pruned ? 'fill-red-600' : hot ? 'fill-pink-700' : 'fill-slate-400'}`}
              stroke="white"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {node.edge}
            </text>
          </g>
        )
      })}
      {nodes.map((node) => {
        const { x, y } = layout.points[node.id]
        const width = nodeWidth(node.label)
        const tone = NODE_TONES[toneOf(node)]
        const visible = node.id < step.shown
        return (
          <g key={node.id} className="transition-opacity" style={{ opacity: visible ? 1 : 0, transitionDuration: duration }}>
            <rect
              x={x - width / 2}
              y={y - NODE_H / 2}
              width={width}
              height={NODE_H}
              rx="6"
              className={`transition-colors ${tone.box}`}
              strokeWidth={node.id === step.current ? 2 : 1.2}
              strokeDasharray={node.pruned ? '3 2' : undefined}
              style={{ transitionDuration: duration }}
            />
            <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10.5" className={`font-mono font-semibold ${tone.text}`}>
              {node.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Árvore + linha do caminho atual + lista de respostas já registradas.
function TreeAnimation({ build, title }) {
  const tree = useMemo(() => build(), [build])
  const player = usePlayer(tree.steps, { slow: 2000, fast: 700 })
  const step = player.step
  return (
    <Stage title={title} player={player} counter={step.calls} counterLabel="calls">
      <div className="space-y-3">
        <DecisionTree tree={tree} step={step} />
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600">path</span>
          <span className="rounded-md border border-pink-300 bg-pink-50 px-2 py-0.5 font-mono whitespace-nowrap text-pink-900">{step.pathText}</span>
          {step.pruned > 0 && (
            <span className="ml-auto rounded-md border border-dashed border-red-300 bg-red-50 px-2 py-0.5 font-mono whitespace-nowrap text-red-700">
              pruned: {step.pruned}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-slate-600">results ({step.results.length})</span>
          {step.results.length === 0 && <span className="text-slate-400">none yet</span>}
          {step.results.map((result, index) => (
            <span
              key={index}
              className="rounded-md border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 font-mono whitespace-nowrap text-emerald-900"
            >
              {result}
            </span>
          ))}
        </div>
      </div>
    </Stage>
  )
}

export function BinaryTreeAnimation() {
  return <TreeAnimation build={binaryTree} title="Choose, explore, un-choose: the tree of 2-character strings" />
}

export function SubsetsAnimation() {
  return <TreeAnimation build={subsetsTree} title="Subsets of [1, 2, 3]: every node is an answer" />
}

export function PermutationsAnimation() {
  return <TreeAnimation build={permutationsTree} title="Orderings of [1, 2, 3]: every leaf is an answer" />
}

export function CombinationsAnimation() {
  return <TreeAnimation build={combinationsTree} title="Choose 2 of 1 to 4: only bigger numbers may follow" />
}

export function PruningAnimation() {
  return <TreeAnimation build={pruningTree} title="Subsets of [1, 2, 3, 4] that add up to 5, with pruning" />
}

// Quantas folhas: 2ⁿ (subconjuntos) contra n! (ordens), em escala logarítmica.
export function GrowthAnimation() {
  const steps = useMemo(() => growthSteps(8), [])
  const player = usePlayer(steps, { slow: 2200, fast: 900 })
  const duration = useDuration(600)
  const top = Math.log10(factorial(8) + 1)
  const width = (value) => `${Math.max(3, (Math.log10(value + 1) / top) * 100)}%`
  const shown = player.step.rows
  return (
    <Stage title="How many leaves the tree has as n grows" player={player}>
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sky-500" /> subsets, 2ⁿ
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-pink-500" /> orderings, n!
          </span>
          <span className="text-slate-400">(logarithmic scale)</span>
        </div>
        {Array.from({ length: 8 }, (_, index) => {
          const n = index + 1
          const visible = n <= shown
          return (
            <div
              key={n}
              className="grid grid-cols-[3rem_minmax(0,1fr)_4.5rem] items-center gap-x-2 gap-y-0.5 text-xs transition-opacity"
              style={{ opacity: visible ? 1 : 0.15, transitionDuration: duration }}
            >
              <span className="row-span-2 font-mono font-semibold whitespace-nowrap text-slate-600">n = {n}</span>
              <div className="h-2.5 rounded bg-slate-100">
                <div className="h-2.5 rounded bg-sky-500 transition-all" style={{ width: visible ? width(2 ** n) : '0%', transitionDuration: duration }} />
              </div>
              <span className="text-right font-mono whitespace-nowrap text-sky-800">{(2 ** n).toLocaleString('en-US')}</span>
              <div className="h-2.5 rounded bg-slate-100">
                <div className="h-2.5 rounded bg-pink-500 transition-all" style={{ width: visible ? width(factorial(n)) : '0%', transitionDuration: duration }} />
              </div>
              <span className="text-right font-mono whitespace-nowrap text-pink-800">{factorial(n).toLocaleString('en-US')}</span>
            </div>
          )
        })}
      </div>
    </Stage>
  )
}
