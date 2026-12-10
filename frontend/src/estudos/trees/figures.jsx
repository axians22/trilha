import { useMemo, useState } from 'react'
import { Stage, usePlayer } from '../dsa/player.jsx'
import { Legend, ListBox, NodeDiagram, Split } from './diagram.jsx'
import { bfsSteps, bstSteps, depthSteps, dfsSteps, invertSteps, vocabularySteps } from './logic.js'

// Animações dos capítulos de árvores. Cada uma recebe os passos de logic.js e só desenha.

// A árvore do passo: posições do layout, cor de cada nó e de cada aresta.
export function TreeDrawing({ step }) {
  const { layout } = step
  const nodes = Object.entries(layout.pos).map(([value, at]) => ({
    id: value,
    label: value,
    x: at.x,
    y: at.y,
    tone: step.tones?.[value] ?? 'plain',
    badge: step.badges?.[value],
  }))
  const edges = layout.edges.map(([from, to]) => ({ from, to, tone: step.edgeTones?.[`${from}-${to}`] ?? 'plain' }))
  return <NodeDiagram width={layout.width} height={layout.height} nodes={nodes} edges={edges} label="Binary tree" />
}

function TreeStage({ title, steps, counterLabel, legend }) {
  const player = usePlayer(steps)
  const step = player.step
  const lists = step.lists ?? []
  return (
    <Stage title={title} player={player} counter={counterLabel ? step.count : undefined} counterLabel={counterLabel}>
      <div className="space-y-2">
        {lists.length > 0 ? (
          <Split
            figure={<TreeDrawing step={step} />}
            side={lists.map((list) => (
              <ListBox key={list.label} label={list.label} items={list.items} tone={list.tone} />
            ))}
          />
        ) : (
          <TreeDrawing step={step} />
        )}
        {legend && <Legend items={legend} />}
      </div>
    </Stage>
  )
}

export function VocabularyAnimation() {
  const steps = useMemo(() => vocabularySteps(), [])
  return <TreeStage title="Root, children, leaves, depth and height" steps={steps} />
}

const ORDERS = [
  ['preorder', 'Preorder'],
  ['inorder', 'Inorder'],
  ['postorder', 'Postorder'],
]

export function DfsAnimation() {
  const [order, setOrder] = useState('preorder')
  const steps = useMemo(() => dfsSteps(order), [order])
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-slate-500">Order</span>
        {ORDERS.map(([value, text]) => (
          <button
            key={value}
            type="button"
            className={`cursor-pointer rounded-md border px-2 py-1 font-medium ${order === value ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white hover:border-indigo-400'}`}
            onClick={() => setOrder(value)}
          >
            {text}
          </button>
        ))}
      </div>
      <TreeStage
        key={order}
        title="Depth-first: go down first, come back later"
        steps={steps}
        counterLabel="written"
        legend={[
          ['current', 'current call'],
          ['frontier', 'waiting on the stack'],
          ['done', 'written'],
        ]}
      />
    </div>
  )
}

export function BfsAnimation() {
  const steps = useMemo(() => bfsSteps(), [])
  return (
    <TreeStage
      title="Breadth-first: one level at a time, with a queue"
      steps={steps}
      counterLabel="visited"
      legend={[
        ['current', 'being visited'],
        ['frontier', 'in the queue'],
        ['done', 'visited'],
      ]}
    />
  )
}

export function DepthAnimation() {
  const steps = useMemo(() => depthSteps(), [])
  return (
    <TreeStage
      title="Each node answers 1 + the deeper of its children"
      steps={steps}
      counterLabel="answered"
      legend={[
        ['current', 'answering now'],
        ['frontier', 'waiting for children'],
        ['done', 'answered'],
      ]}
    />
  )
}

export function InvertAnimation() {
  const steps = useMemo(() => invertSteps(), [])
  return <TreeStage title="Swap the children of every node" steps={steps} counterLabel="swapped" legend={[['current', 'swapping now'], ['done', 'already swapped']]} />
}

export function BstAnimation() {
  const steps = useMemo(() => bstSteps(), [])
  return (
    <TreeStage
      title="Smaller to the left, bigger to the right"
      steps={steps}
      counterLabel="nodes checked"
      legend={[
        ['current', 'comparing'],
        ['frontier', 'path so far'],
        ['special', 'p and q'],
        ['done', 'answer'],
        ['dim', 'skipped'],
      ]}
    />
  )
}
