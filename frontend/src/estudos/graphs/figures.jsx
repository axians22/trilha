import { useMemo } from 'react'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { Legend, ListBox, NodeDiagram, Split } from '../trees/diagram.jsx'
import { adjacencySteps, componentSteps, edgeKey, graphBfsSteps, graphDfsSteps, islandSteps, MAIN, SPLIT } from './logic.js'

// Animações dos capítulos de grafos. Cada uma recebe os passos de logic.js e só desenha.

function GraphDrawing({ graph, step, edges = graph.edges, directed = false }) {
  const nodes = graph.pos.map((at, v) => ({
    id: v,
    label: String(v),
    x: at.x,
    y: at.y,
    tone: step.tones?.[v] ?? 'plain',
    badge: step.badges?.[v],
  }))
  const lines = edges.map(([a, b]) => ({ from: a, to: b, tone: step.edgeTones?.[edgeKey(a, b)] ?? 'plain' }))
  return <NodeDiagram width={graph.width} height={graph.height} nodes={nodes} edges={lines} directed={directed} label="Graph" />
}

function GraphStage({ graph, title, steps, counterLabel, legend }) {
  const player = usePlayer(steps)
  const step = player.step
  return (
    <Stage title={title} player={player} counter={step.count} counterLabel={counterLabel}>
      <div className="space-y-2">
        <Split
          figure={<GraphDrawing graph={graph} step={step} />}
          side={(step.lists ?? []).map((list) => (
            <ListBox key={list.label} label={list.label} items={list.items} tone={list.tone} />
          ))}
        />
        {legend && <Legend items={legend} />}
      </div>
    </Stage>
  )
}

// Lista de adjacência montada aresta por aresta.
export function AdjacencyAnimation() {
  const steps = useMemo(() => adjacencySteps(), [])
  const player = usePlayer(steps)
  const duration = useDuration(300)
  const step = player.step
  const changed = new Set(step.changed ?? [])
  const shownStep = { ...step, edgeTones: step.active ? { [step.active]: 'active' } : {} }
  return (
    <Stage title="From edges to an adjacency list" player={player} counter={step.count ?? 0} counterLabel="edges">
      <Split
        figure={<GraphDrawing graph={MAIN} step={shownStep} edges={step.shown} directed={step.directed} />}
        side={
          <div className="space-y-1">
            <p className="text-[11px] font-semibold whitespace-nowrap text-slate-600">{step.directed ? 'adjacency list (directed)' : 'adjacency list'}</p>
            <ul className="space-y-1">
              {step.rows.map((list, v) => (
                <li
                  key={v}
                  className={`flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 transition-colors ${changed.has(v) ? 'border-pink-300 bg-pink-50' : 'border-slate-200 bg-white'}`}
                  style={{ transitionDuration: duration }}
                >
                  <span className="w-9 shrink-0 font-mono text-xs font-semibold whitespace-nowrap text-slate-700">{v} →</span>
                  <span className="flex min-h-5 flex-wrap gap-0.5">
                    {list.length === 0 ? (
                      <span className="font-mono text-xs text-slate-400">[ ]</span>
                    ) : (
                      list.map((next, index) => (
                        <span key={index} className="rounded border border-sky-300 bg-sky-100 px-1 font-mono text-xs font-semibold text-sky-900">
                          {next}
                        </span>
                      ))
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        }
      />
    </Stage>
  )
}

export function GraphBfsAnimation() {
  const steps = useMemo(() => graphBfsSteps(false), [])
  return (
    <GraphStage
      graph={MAIN}
      title="BFS: the queue decides who is next, visited stops repeats"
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

export function GraphDfsAnimation() {
  const steps = useMemo(() => graphDfsSteps(), [])
  return (
    <GraphStage
      graph={MAIN}
      title="DFS: dive into the first new neighbor, back up at dead ends"
      steps={steps}
      counterLabel="seen"
      legend={[
        ['current', 'current call'],
        ['frontier', 'waiting on the stack'],
        ['done', 'finished'],
      ]}
    />
  )
}

export function ShortestPathAnimation() {
  const steps = useMemo(() => graphBfsSteps(true), [])
  return (
    <GraphStage
      graph={MAIN}
      title="BFS spreads in rings: d = edges from 0"
      steps={steps}
      counterLabel="visited"
      legend={[
        ['current', 'being visited'],
        ['frontier', 'in the queue'],
        ['done', 'visited'],
        ['special', 'shortest path'],
      ]}
    />
  )
}

export function ComponentsAnimation() {
  const steps = useMemo(() => componentSteps(), [])
  return (
    <GraphStage
      graph={SPLIT}
      title="One flood per component"
      steps={steps}
      counterLabel="components"
      legend={[
        ['done', 'component 1'],
        ['special', 'component 2'],
        ['indigo', 'component 3'],
        ['plain', 'not reached yet'],
      ]}
    />
  )
}

const ISLAND_TONES = [
  'border-emerald-500 bg-emerald-200 text-emerald-900',
  'border-violet-500 bg-violet-200 text-violet-900',
  'border-pink-500 bg-pink-200 text-pink-900',
]

// Grade de ilhas: água, terra ainda não vista e cada ilha com sua cor.
const same = (a, r, c) => a && a[0] === r && a[1] === c

export function IslandsAnimation() {
  const steps = useMemo(() => islandSteps(), [])
  const player = usePlayer(steps, { slow: 1700, fast: 380 })
  const duration = useDuration(300)
  const step = player.step
  return (
    <Stage title="Scan the grid, flood each new island" player={player} counter={step.count} counterLabel="islands">
      <div className="space-y-2">
        <div className="mx-auto grid w-max grid-cols-5 gap-1.5">
          {step.cells.map((row, r) =>
            row.map((cell, c) => {
              const tone = !cell.land
                ? 'border-sky-200 bg-sky-50 text-sky-300'
                : cell.island === null
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : ISLAND_TONES[cell.island]
              const flood = same(step.flood, r, c)
              const scan = same(step.scan, r, c)
              return (
                <div
                  key={`${r}-${c}`}
                  className={`flex size-11 flex-col items-center justify-center rounded-md border font-mono transition-all ${tone} ${
                    flood ? 'scale-110 ring-2 ring-pink-500' : scan ? 'ring-2 ring-indigo-500' : ''
                  }`}
                  style={{ transitionDuration: duration }}
                >
                  <span className="text-sm leading-none font-bold">{cell.land ? 1 : 0}</span>
                  <span className="text-[9px] leading-none whitespace-nowrap opacity-70">
                    {r},{c}
                  </span>
                </div>
              )
            }),
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="inline-block size-3 rounded border border-sky-200 bg-sky-50" />
            water
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="inline-block size-3 rounded border border-amber-400 bg-amber-100" />
            land not seen yet
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="inline-block size-3 rounded ring-2 ring-indigo-500" />
            scan position
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span className="inline-block size-3 rounded ring-2 ring-pink-500" />
            just flooded
          </span>
        </div>
      </div>
    </Stage>
  )
}
