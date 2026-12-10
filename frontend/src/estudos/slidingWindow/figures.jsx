import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { compareSteps, FIXED_K, FIXED_NUMS, fixedSteps, PRICES, stockSteps, TEXT, variableSteps } from './logic.js'

// Animações dos capítulos de Sliding Window. Cada uma recebe os passos de
// logic.js e só desenha.

// Um valor com rótulo, como "sum = 8", sem quebrar no meio.
function Badge({ label, value, tone = 'slate' }) {
  const tones = {
    slate: 'border-slate-300 bg-white text-slate-700',
    violet: 'border-violet-300 bg-violet-50 text-violet-900',
    emerald: 'border-emerald-400 bg-emerald-50 text-emerald-900',
    amber: 'border-amber-300 bg-amber-50 text-amber-900',
  }
  return (
    <span className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>
      {label} = {value}
    </span>
  )
}

// Capítulo 1: a moldura de k casas desliza; sai uma, entra outra.
export function FixedWindowAnimation() {
  const steps = useMemo(() => fixedSteps(), [])
  const player = usePlayer(steps, { slow: 2400 })
  const { start, sum, best, leaving, entering } = player.step
  const inside = (index) => start !== null && index >= start && index < start + FIXED_K
  const cells = FIXED_NUMS.map((value, index) => ({
    value,
    tone: index === entering ? 'done' : index === leaving ? 'bad' : inside(index) ? 'window' : start !== null && index < start ? 'dim' : 'plain',
  }))
  const pointers = start === null ? [] : [{ at: start, label: 'start', tone: 'violet' }]

  return (
    <Stage title={`A window of ${FIXED_K} slides one step at a time`} player={player} counter={player.step.count} counterLabel="operations">
      <div className="space-y-3">
        <ArrayView cells={cells} pointers={pointers} />
        <div className="flex min-h-8 flex-wrap justify-center gap-2">
          {sum !== null && <Badge label="sum" value={sum} tone="violet" />}
          {best !== null && <Badge label="best" value={best} tone="emerald" />}
        </div>
        <p className="text-center text-xs text-slate-500">
          <span className="font-semibold text-violet-700">violet</span>: inside the window · <span className="font-semibold text-red-700">red</span>:
          leaving · <span className="font-semibold text-emerald-700">green</span>: entering
        </p>
      </div>
    </Stage>
  )
}

// Capítulo 2: a janela cresce pela direita e encolhe pela esquerda quando há repetição.
export function VariableWindowAnimation() {
  const steps = useMemo(() => variableSteps(), [])
  const player = usePlayer(steps, { slow: 2000, fast: 900 })
  const duration = useDuration(300)
  const { left, right, set, clash, bestRange, done } = player.step
  const cells = [...TEXT].map((ch, index) => {
    const inWindow = right !== null && index >= left && index <= right
    const best = done && bestRange && index >= bestRange[0] && index <= bestRange[1]
    return {
      value: ch,
      tone: best ? 'done' : clash && index === right ? 'bad' : inWindow ? 'window' : right !== null && index < left ? 'dim' : 'plain',
    }
  })
  const pointers =
    right === null || done
      ? []
      : [
          { at: left, label: 'L', tone: 'pink' },
          { at: right, label: 'R', tone: 'sky' },
        ]

  return (
    <Stage title="Grow on the right, shrink on the left" player={player} counter={player.step.count} counterLabel="best length">
      <div className="space-y-3">
        <ArrayView cells={cells} pointers={pointers} />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-600">inWindow (a set)</p>
          <div className="flex min-h-8 flex-wrap gap-1.5">
            {set.length === 0 && <span className="font-mono text-xs text-slate-400">empty</span>}
            {set.map((ch) => (
              <span
                key={ch}
                className={`rounded-full border px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  clash && ch === TEXT[right] ? 'border-red-400 bg-red-100 text-red-800' : 'border-violet-300 bg-violet-50 text-violet-900'
                }`}
                style={{ transitionDuration: duration }}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 3: barras de preço por dia, o menor preço até aqui e o melhor par.
export function StockAnimation() {
  const steps = useMemo(() => stockSteps(), [])
  const player = usePlayer(steps, { slow: 2000 })
  const duration = useDuration(300)
  const { day, minDay, bestPair, done } = player.step
  const top = Math.max(...PRICES)

  return (
    <Stage title="Remember the cheapest day, try selling every day" player={player} counter={player.step.count} counterLabel="best profit">
      <div className="space-y-2">
        <div className="mx-auto flex h-36 max-w-md items-end justify-center gap-2">
          {PRICES.map((price, index) => {
            const buy = done ? bestPair?.[0] === index : minDay === index
            const sell = done ? bestPair?.[1] === index : day === index && index !== minDay
            const future = day !== null && index > day
            return (
              <div key={index} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="h-4 font-mono text-[10px] font-bold whitespace-nowrap">
                  {buy && <span className="text-sky-600">buy</span>}
                  {sell && <span className="text-pink-600">{done ? 'sell' : 'sell?'}</span>}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-600">{price}</span>
                <div
                  className={`w-full max-w-12 rounded-t-md border transition-all ${
                    buy
                      ? 'border-sky-500 bg-sky-300'
                      : sell
                        ? 'border-pink-500 bg-pink-300'
                        : future
                          ? 'border-slate-200 bg-slate-100'
                          : 'border-violet-300 bg-violet-100'
                  }`}
                  style={{ height: `${(price / top) * 90}px`, transitionDuration: duration }}
                />
                <span className="font-mono text-[10px] text-slate-400">day {index}</span>
              </div>
            )
          })}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {minDay !== null && <Badge label="minPrice" value={PRICES[done ? bestPair[0] : minDay]} tone="violet" />}
          <Badge label="best" value={player.step.count} tone="emerald" />
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 4: contagem de operações dos dois jeitos, janela por janela.
export function CompareAnimation() {
  const steps = useMemo(() => compareSteps(), [])
  const player = usePlayer(steps)
  const duration = useDuration(400)
  const { start, brute, sliding } = player.step
  const max = Math.max(...steps.map((step) => step.brute))
  const cells = FIXED_NUMS.map((value, index) => ({
    value,
    tone: start !== null && index >= start && index < start + FIXED_K ? 'window' : 'plain',
  }))
  const bars = [
    ['Brute force', brute, 'bg-amber-500'],
    ['Sliding window', sliding, 'bg-emerald-500'],
  ]

  return (
    <Stage title="Recompute every window, or reuse the last sum?" player={player} counter={player.step.count} counterLabel="windows">
      <div className="space-y-3">
        <ArrayView cells={cells} />
        <div className="space-y-2">
          {bars.map(([label, value, color]) => (
            <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)_5.5rem] items-center gap-2 text-xs">
              <span className="font-semibold whitespace-nowrap text-slate-600">{label}</span>
              <div className="h-4 rounded bg-slate-100">
                <div className={`h-4 rounded transition-all ${color}`} style={{ width: `${(value / max) * 100}%`, transitionDuration: duration }} />
              </div>
              <span className="text-right font-mono whitespace-nowrap">{value} ops</span>
            </div>
          ))}
        </div>
      </div>
    </Stage>
  )
}
