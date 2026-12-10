import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { cycleSteps, frontSteps, middleSteps, reverseSteps } from './logic.js'

// Animações do estudo de Linked List. Cada uma recebe os passos de logic.js e só desenha.

const NODE_TONES = {
  plain: 'border-sky-300 bg-sky-100 text-sky-900',
  active: 'border-pink-400 bg-pink-100 text-pink-900',
  done: 'border-emerald-500 bg-emerald-100 text-emerald-900',
}

const POINTER_TONES = {
  pink: 'text-pink-600',
  sky: 'text-sky-600',
  violet: 'text-violet-600',
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
}

const ARROWS = {
  right: <span className="text-sky-600">→</span>,
  left: <span className="text-pink-600">←</span>,
  none: null,
}

// Rótulos dos ponteiros em cima de uma casa, um embaixo do outro.
function Labels({ pointers }) {
  return (
    <div className="flex h-8 flex-col items-center justify-end">
      {pointers.map((pointer) => (
        <span key={pointer.label} className={`font-mono text-[10px] leading-tight font-bold whitespace-nowrap ${POINTER_TONES[pointer.tone ?? 'pink']}`}>
          {pointer.label}↓
        </span>
      ))}
    </div>
  )
}

// Uma lista ligada desenhada em casas de largura fixa (nó w-10, seta w-6), para a
// seta do ciclo poder ser calculada em pixels. Casas: 0 = null da esquerda,
// 1..n = nós, n + 1 = null da direita. gaps[k] liga a casa k à casa k + 1.
export function LinkedRow({ nodes, gaps, leftNull = false, rightNull = false, pointers = [], active, found }) {
  const duration = useDuration(300)
  const n = nodes.length
  const slots = []
  const pointersAt = (slot) => pointers.filter((pointer) => pointer.at === slot)
  const gap = (k) => (
    <div key={`gap${k}`} className="flex w-6 shrink-0 flex-col items-center">
      <div className="h-8" />
      <div className="flex h-10 items-center justify-center font-mono text-base font-bold">{ARROWS[gaps[k] ?? 'none']}</div>
    </div>
  )
  const nullSlot = (slot) => (
    <div key={`slot${slot}`} className="flex w-10 shrink-0 flex-col items-center">
      <Labels pointers={pointersAt(slot)} />
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-dashed border-slate-300 font-mono text-[10px] text-slate-400">
        null
      </div>
    </div>
  )
  if (leftNull) {
    slots.push(nullSlot(0))
    slots.push(gap(0))
  }
  nodes.forEach((value, index) => {
    const slot = index + 1
    if (index > 0) slots.push(gap(slot - 1))
    const tone = slot === found ? 'done' : slot === active ? 'active' : 'plain'
    slots.push(
      <div key={`slot${slot}`} className="flex w-10 shrink-0 flex-col items-center">
        <Labels pointers={pointersAt(slot)} />
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-md border font-mono text-xs font-semibold whitespace-nowrap transition-all ${NODE_TONES[tone]}`}
          style={{ transitionDuration: duration }}
        >
          {value}
        </div>
      </div>,
    )
  })
  if (rightNull) {
    slots.push(gap(n))
    slots.push(nullSlot(n + 1))
  }
  return <div className="mx-auto flex w-max">{slots}</div>
}

export function FrontAnimation() {
  const steps = useMemo(() => frontSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const { array, list, focus, arrayMoves, listWrites } = player.step
  const cells = array.cells.map((value, index) => ({
    value,
    tone: index === array.found ? 'done' : index === array.active ? 'active' : value === '' ? 'dim' : 'plain',
  }))
  const panel = (name) =>
    `space-y-1 rounded-lg border p-2 transition-colors ${focus === name ? 'border-pink-300 bg-pink-50/40' : 'border-slate-200'}`
  return (
    <Stage title="Insert at the front, then read position 2" player={player} counter={`array ${arrayMoves} · list ${listWrites}`} counterLabel="writes">
      <div className="space-y-3">
        <div className={panel('array')}>
          <p className="font-mono text-[10px] font-semibold text-slate-500">array</p>
          <ArrayView cells={cells} pointers={array.found === undefined ? [] : [{ at: array.found, label: 'jump', tone: 'emerald' }]} />
        </div>
        <div className={panel('list')}>
          <p className="font-mono text-[10px] font-semibold text-slate-500">linked list</p>
          <LinkedRow {...list} />
        </div>
      </div>
    </Stage>
  )
}

export function ReverseAnimation() {
  const steps = useMemo(() => reverseSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const { flipped, newHead, ...row } = player.step
  return (
    <Stage title="Turn every arrow around with prev, curr and next" player={player} counter={flipped} counterLabel="arrows turned">
      <LinkedRow {...row} found={newHead ? row.active : undefined} />
    </Stage>
  )
}

export function MiddleAnimation() {
  const steps = useMemo(() => middleSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const { rounds, ...row } = player.step
  return (
    <Stage title="slow hops once, fast hops twice" player={player} counter={rounds} counterLabel="rounds">
      <LinkedRow {...row} />
    </Stage>
  )
}

// Ciclo: a fileira de nós e, embaixo, a seta curva do último nó de volta.
const SLOT = 40
const GAP = 24

export function CycleAnimation() {
  const steps = useMemo(() => cycleSteps(), [])
  const player = usePlayer(steps, { slow: 2300 })
  const { nodes, cycleTo, slow, fast, rounds, met } = player.step
  const n = nodes.length
  const width = n * SLOT + (n - 1) * GAP
  const center = (index) => index * (SLOT + GAP) + SLOT / 2
  const gaps = ['none', ...nodes.slice(1).map(() => 'right')]
  const pointers = [
    { at: slow + 1, label: 'slow', tone: 'sky' },
    { at: fast + 1, label: 'fast', tone: 'pink' },
  ]
  return (
    <Stage title="Tortoise and hare: if there is a loop, they meet" player={player} counter={rounds} counterLabel="rounds">
      <div className="mx-auto w-max">
        <LinkedRow nodes={nodes} gaps={gaps} pointers={pointers} active={met ? undefined : fast + 1} found={met ? slow + 1 : undefined} />
        <svg width={width} height="34" viewBox={`0 0 ${width} 34`} className="block" aria-hidden="true">
          <defs>
            <marker id="linked-list-cycle-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-pink-500" />
            </marker>
          </defs>
          <path
            d={`M ${center(n - 1)} 2 C ${center(n - 1)} 34, ${center(cycleTo)} 34, ${center(cycleTo)} 6`}
            fill="none"
            className="stroke-pink-500"
            strokeWidth="2"
            strokeDasharray="4 3"
            markerEnd="url(#linked-list-cycle-head)"
          />
        </svg>
      </div>
    </Stage>
  )
}
