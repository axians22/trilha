import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { callStackSteps, nextGreaterSteps, opsSteps, parenSteps } from './logic.js'

// Animações do estudo de Stack. Cada uma recebe os passos de logic.js e só desenha.

const ITEM_TONES = {
  plain: 'border-sky-300 bg-sky-100 text-sky-900',
  active: 'border-pink-400 bg-pink-100 text-pink-900',
  window: 'border-violet-400 bg-violet-100 text-violet-900',
  done: 'border-emerald-500 bg-emerald-100 text-emerald-900',
  bad: 'border-red-400 bg-red-100 text-red-800',
}

// Pilha desenhada na vertical: o fundo embaixo, o topo em cima com a marca "top".
// items: [{ value, sub?, tone? }] do fundo para o topo.
export function Pile({ items, slots = 4, wide = false, title = 'stack' }) {
  const duration = useDuration(300)
  const width = wide ? 'w-36' : 'w-20'
  return (
    // px-12: espaço para a marca "top", que fica do lado direito da pilha.
    <div className="flex flex-col items-center gap-1 px-12">
      <div className={`flex flex-col-reverse gap-1 rounded-b-lg border-x-2 border-b-2 border-slate-400 px-1.5 pt-1 pb-1.5 ${width}`}>
        {items.map((item, index) => {
          const top = index === items.length - 1
          return (
            <div key={index} className="relative">
              <div
                className={`flex h-9 flex-col items-center justify-center rounded-md border font-mono text-xs font-semibold whitespace-nowrap transition-all ${ITEM_TONES[item.tone ?? 'plain']}`}
                style={{ transitionDuration: duration }}
              >
                <span>{item.value}</span>
                {item.sub && <span className="text-[9px] font-medium opacity-70">{item.sub}</span>}
              </div>
              {top && (
                <span className="absolute top-1/2 left-full ml-2 -translate-y-1/2 font-mono text-[10px] font-bold whitespace-nowrap text-pink-600">
                  ← top
                </span>
              )}
            </div>
          )
        })}
        {/* Espaços vazios mantêm a altura da pilha estável durante a animação. */}
        {Array.from({ length: Math.max(0, slots - items.length) }, (_, index) => (
          <div key={`empty${index}`} className="h-9" />
        ))}
      </div>
      <span className="font-mono text-[10px] text-slate-500">{title}</span>
    </div>
  )
}

const OP_TONES = {
  push: 'border-pink-300 bg-pink-50 text-pink-800',
  pop: 'border-amber-300 bg-amber-50 text-amber-900',
  peek: 'border-violet-300 bg-violet-50 text-violet-900',
}

export function OpsAnimation() {
  const steps = useMemo(() => opsSteps(), [])
  const player = usePlayer(steps, { slow: 2000 })
  const { items, op, result } = player.step
  const tone = op === 'push' ? 'active' : op === 'peek' ? 'window' : 'plain'
  return (
    <Stage title="push, pop and peek: only the top moves" player={player} counter={player.step.count} counterLabel="operations">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <Pile items={items.map((value, index) => ({ value, tone: index === items.length - 1 ? tone : 'plain' }))} slots={3} />
        <div className="flex min-w-32 flex-col items-center gap-2">
          <span className={`rounded-md border px-3 py-1 font-mono text-sm font-semibold whitespace-nowrap ${op ? OP_TONES[op] : 'border-slate-200 text-slate-400'}`}>
            {player.step.label}
          </span>
          <span className={`font-mono text-xs whitespace-nowrap ${result !== undefined ? 'text-slate-700' : 'text-transparent'}`}>
            {op === 'pop' ? 'returned' : 'top is'}: {result ?? '-'}
          </span>
        </div>
      </div>
    </Stage>
  )
}

export function ParenAnimation() {
  const steps = useMemo(() => parenSteps(), [])
  const player = usePlayer(steps, { slow: 1900 })
  const { s, i, stack, event, verdict, done } = player.step
  const cells = [...s].map((ch, index) => ({
    value: ch,
    tone: i === null ? (done ? 'done' : 'plain') : index < i ? 'done' : index === i ? (event === 'bad' ? 'bad' : 'active') : 'plain',
  }))
  const pileTone = event === 'push' ? 'active' : 'plain'
  return (
    <Stage title="Match each closing bracket with the top of the stack" player={player}>
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="space-y-2">
          <ArrayView cells={cells} pointers={i === null ? [] : [{ at: i, label: 'ch', tone: 'pink' }]} />
          <p className="text-center text-xs whitespace-nowrap">
            {verdict === undefined ? (
              <span className="text-slate-400">reading…</span>
            ) : verdict ? (
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">valid</span>
            ) : (
              <span className="rounded-md bg-red-100 px-2 py-0.5 font-semibold text-red-700">not valid</span>
            )}
          </p>
        </div>
        <Pile items={stack.map((value, index) => ({ value, tone: index === stack.length - 1 ? pileTone : 'plain' }))} slots={3} />
      </div>
    </Stage>
  )
}

export function NextGreaterAnimation() {
  const steps = useMemo(() => nextGreaterSteps(), [])
  const player = usePlayer(steps, { slow: 2000 })
  const { nums, i, answer, stack, resolved, pushes, pops } = player.step
  const waiting = new Set(stack)
  const cells = nums.map((value, index) => ({
    value,
    tone: index === resolved ? 'done' : index === i ? 'active' : waiting.has(index) ? 'window' : answer[index] !== null ? 'dim' : 'plain',
  }))
  const answerCells = answer.map((value, index) => ({ value: value ?? '?', tone: value === null ? 'plain' : index === resolved ? 'done' : 'warn' }))
  return (
    <Stage title="A stack of positions still waiting for a bigger number" player={player} counter={`${pushes} push, ${pops} pop`} counterLabel="work">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="space-y-3">
          <div>
            <p className="mb-1 text-center font-mono text-[10px] text-slate-500">nums</p>
            <ArrayView cells={cells} pointers={i === null ? [] : [{ at: i, label: 'i', tone: 'pink' }]} />
          </div>
          <div>
            <p className="mb-1 text-center font-mono text-[10px] text-slate-500">answer</p>
            <ArrayView cells={answerCells} size="sm" />
          </div>
        </div>
        <Pile
          items={stack.map((index) => ({ value: nums[index], sub: `pos ${index}`, tone: 'window' }))}
          slots={3}
          title="stack (positions)"
        />
      </div>
    </Stage>
  )
}

export function CallStackAnimation() {
  const steps = useMemo(() => callStackSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const { frames, result } = player.step
  return (
    <Stage title="The call stack of fact(3)" player={player} counter={frames.length} counterLabel="frames">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <Pile
          items={frames.map((frame) => ({ value: frame.call, sub: frame.note, tone: frame.active ? 'done' : 'plain' }))}
          slots={3}
          wide
          title="call stack"
        />
        <span className={`font-mono text-sm font-semibold whitespace-nowrap ${result !== undefined ? 'text-emerald-700' : 'text-transparent'}`}>
          fact(3) = {result ?? 0}
        </span>
      </div>
    </Stage>
  )
}
