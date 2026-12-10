import { useMemo } from 'react'
import { Stage, usePlayer } from '../dsa/player.jsx'
import { ArrayView } from '../dsa/ui.jsx'
import { Legend, ListBox, NodeDiagram } from '../trees/diagram.jsx'
import { heapLayout, kthSteps, mergeSteps, parentOf, popSteps, pushSteps, shapeSteps, topKSteps } from './logic.js'

// Animações dos capítulos de heap: o mesmo heap desenhado como árvore e como
// array, com os índices embaixo de cada nó. Os passos vêm de logic.js.

// Tom do nó na árvore → tom da casinha no array.
const CELL_TONE = { plain: 'plain', current: 'active', frontier: 'warn', done: 'done', special: 'window', dim: 'dim' }

const LEGEND = [
  ['current', 'moving value'],
  ['frontier', 'compared with'],
  ['done', 'in place'],
]

export function HeapView({ step }) {
  const heap = step.heap
  const layout = heapLayout(Math.max(heap.length, 1))
  const label = (item) => (step.entries ? item[0] : item)
  const nodes = heap.map((item, i) => ({
    id: i,
    label: String(label(item)),
    x: layout.pos[i].x,
    y: layout.pos[i].y,
    tone: step.tones?.[i] ?? 'plain',
    badge: step.entries ? `list ${item[1]}` : step.badges === 'index' ? `i=${i}` : undefined,
  }))
  const edges = heap.slice(1).map((_, k) => {
    const child = k + 1
    const parent = parentOf(child)
    return { from: parent, to: child, tone: step.edgeTones?.[`${parent}-${child}`] ?? 'plain' }
  })
  return (
    <div className="space-y-3">
      {heap.length === 0 ? (
        <p className="py-6 text-center font-mono text-xs text-slate-400">heap is empty</p>
      ) : (
        <NodeDiagram width={layout.width} height={layout.height} nodes={nodes} edges={edges} label="Heap as a tree" className="max-w-sm" />
      )}
      <div className="space-y-1">
        <p className="text-center text-[11px] font-semibold text-slate-500">the same heap as an array</p>
        {heap.length === 0 ? (
          <p className="text-center font-mono text-xs text-slate-400">[ ]</p>
        ) : (
          <ArrayView
            cells={heap.map((item, i) => ({ value: label(item), tone: CELL_TONE[step.tones?.[i] ?? 'plain'] }))}
            pointers={step.pointers ?? []}
          />
        )}
      </div>
    </div>
  )
}

function HeapStage({ title, steps, counterLabel, legend = LEGEND, children }) {
  const player = usePlayer(steps)
  const step = player.step
  return (
    <Stage title={title} player={player} counter={counterLabel ? step.count : undefined} counterLabel={counterLabel}>
      <div className="space-y-3">
        {children?.(step)}
        <HeapView step={step} />
        {legend && <Legend items={legend} />}
      </div>
    </Stage>
  )
}

export function ShapeAnimation() {
  const steps = useMemo(() => shapeSteps(), [])
  return (
    <HeapStage
      title="One heap, two views: a tree and an array"
      steps={steps}
      legend={[
        ['current', 'index i'],
        ['frontier', 'children 2i+1, 2i+2'],
        ['special', 'parent (i-1)/2'],
      ]}
    />
  )
}

export function PushAnimation() {
  const steps = useMemo(() => pushSteps(), [])
  return <HeapStage title="Push: add at the end, then sift up" steps={steps} counterLabel="swaps" />
}

export function PopAnimation() {
  const steps = useMemo(() => popSteps(), [])
  return <HeapStage title="Pop: last item to the root, then sift down" steps={steps} counterLabel="swaps" />
}

// A entrada lida da esquerda para a direita, com a posição atual.
function StreamRow({ step }) {
  return (
    <div className="space-y-1">
      <p className="text-center text-[11px] font-semibold text-slate-500">input</p>
      <ArrayView
        size="sm"
        showIndex={false}
        cells={step.stream.map((value, i) => ({ value, tone: step.at === null ? 'plain' : i < step.at ? 'dim' : i === step.at ? 'active' : 'plain' }))}
        pointers={step.at === null ? [] : [{ at: step.at, label: 'x', tone: 'pink' }]}
      />
      {step.dropped !== undefined && step.dropped !== null && (
        <p className="text-center font-mono text-xs text-slate-500">
          popped: <span className="font-semibold text-red-700">{step.dropped}</span>
        </p>
      )}
    </div>
  )
}

export function TopKAnimation() {
  const steps = useMemo(() => topKSteps(), [])
  return (
    <HeapStage title="Keep only the k largest: a min-heap of size k" steps={steps} counterLabel="heap size" legend={[['current', 'just pushed'], ['frontier', 'new top'], ['done', 'the answer']]}>
      {(step) => <StreamRow step={step} />}
    </HeapStage>
  )
}

export function KthAnimation() {
  const steps = useMemo(() => kthSteps(), [])
  return (
    <HeapStage title="The top of the heap is the kth largest" steps={steps} counterLabel="calls to add" legend={[['current', 'just pushed'], ['done', 'kth largest']]}>
      {(step) => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <ListBox label="add returned" items={step.answers} tone="emerald" empty="nothing yet" />
          {step.dropped !== undefined && step.dropped !== null && (
            <p className="font-mono text-xs text-slate-500">
              popped: <span className="font-semibold text-red-700">{step.dropped}</span>
            </p>
          )}
        </div>
      )}
    </HeapStage>
  )
}

// As k listas, com o que já saiu riscado, e a lista final.
function MergeLists({ step }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1">
        {step.lists.map((list, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="w-11 shrink-0 font-mono text-[11px] font-semibold whitespace-nowrap text-slate-500">list {i}</span>
            <div className="flex flex-wrap gap-1">
              {list.map((value, j) => {
                const used = j < step.next[i] && !step.heap.some((entry) => entry[1] === i && entry[2] === j)
                const waiting = step.heap.some((entry) => entry[1] === i && entry[2] === j)
                return (
                  <span
                    key={j}
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold whitespace-nowrap ${
                      waiting ? 'border-amber-400 bg-amber-100 text-amber-900' : used ? 'border-slate-200 bg-slate-50 text-slate-300 line-through' : 'border-sky-300 bg-sky-100 text-sky-900'
                    }`}
                  >
                    {value}
                  </span>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <ListBox label="out" items={step.out} tone="emerald" />
    </div>
  )
}

export function MergeAnimation() {
  const steps = useMemo(() => mergeSteps(), [])
  return (
    <HeapStage title="The heap holds one front value per list" steps={steps} counterLabel="merged" legend={[['current', 'just pushed'], ['plain', 'waiting in the heap']]}>
      {(step) => <MergeLists step={step} />}
    </HeapStage>
  )
}

