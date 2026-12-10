import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { answerSteps, boundarySteps, classicSteps, costSteps, formatNumber, lowerBoundSteps } from './logic.js'

// Animações do estudo de Binary Search. Cada uma recebe os passos de logic.js e só desenha.

// Ponteiros curtos (L, R, M) para não se atropelarem quando caem na mesma casa.
function rangePointers({ left, right, mid }) {
  const pointers = [
    { at: left, label: 'L', tone: 'sky' },
    { at: right, label: 'R', tone: 'violet' },
  ]
  if (mid !== null && mid !== undefined) pointers.push({ at: mid, label: 'M', tone: 'pink' })
  return pointers
}

function Legend() {
  return (
    <p className="mt-2 text-center font-mono text-[10px] whitespace-nowrap text-slate-500">
      <span className="font-bold text-sky-600">L</span> = left · <span className="font-bold text-violet-600">R</span> = right ·{' '}
      <span className="font-bold text-pink-600">M</span> = mid
    </p>
  )
}

export function ClassicAnimation() {
  const steps = useMemo(() => classicSteps(), [])
  const player = usePlayer(steps, { slow: 2000 })
  const { nums, left, right, mid, found, checks } = player.step
  const cells = nums.map((value, index) => ({
    value,
    tone: index === found ? 'done' : index === mid ? 'active' : index < left || index > right ? 'dim' : 'plain',
  }))
  return (
    <Stage title="Look at the middle, drop half" player={player} counter={checks} counterLabel="checks">
      <ArrayView cells={cells} pointers={rangePointers({ left, right, mid })} />
      <Legend />
    </Stage>
  )
}

export function BoundaryAnimation() {
  const steps = useMemo(() => boundarySteps(), [])
  const player = usePlayer(steps, { slow: 2300 })
  const { nums, left, right, mid, buggy, result } = player.step
  const cells = nums.map((value, index) => ({
    value,
    tone:
      result !== undefined && result === index
        ? 'done'
        : result === -1 && index === left
          ? 'bad'
          : index === mid
            ? 'active'
            : index < left || index > right
              ? 'dim'
              : 'plain',
  }))
  return (
    <Stage title="The off-by-one trap: < or <=" player={player}>
      <div className="space-y-3">
        <p className="text-center">
          <span
            className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold whitespace-nowrap ${buggy ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}
          >
            {buggy ? 'with the bug' : 'correct'}
          </span>
        </p>
        <ArrayView cells={cells} pointers={rangePointers({ left, right, mid })} />
        <p className="text-center font-mono text-xs whitespace-nowrap text-slate-600">
          returns: <span className="font-semibold">{result ?? '…'}</span>
        </p>
      </div>
    </Stage>
  )
}

export function LowerBoundAnimation() {
  const steps = useMemo(() => lowerBoundSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const { nums, target, left, right, mid, answer, checks } = player.step
  // Uma casa extra no fim: a posição "depois do último", onde right começa.
  const cells = [...nums, 'end'].map((value, index) => ({
    value,
    tone:
      index === answer
        ? 'done'
        : index === mid
          ? 'active'
          : index === nums.length
            ? 'dim'
            : index < left || index > right
              ? 'dim'
              : 'plain',
  }))
  const verdicts = nums.map((value) => ({ value: value >= target ? 'yes' : 'no', tone: value >= target ? 'done' : 'warn' }))
  return (
    <Stage title={`First position where nums[i] >= ${target}`} player={player} counter={checks} counterLabel="checks">
      <div className="space-y-3">
        <ArrayView cells={cells} pointers={answer === undefined ? rangePointers({ left, right, mid }) : [{ at: answer, label: 'answer', tone: 'emerald' }]} />
        <div>
          <p className="mb-1 text-center font-mono text-[10px] text-slate-500">nums[i] &gt;= {target}?</p>
          <ArrayView cells={verdicts} size="sm" showIndex={false} />
        </div>
        <Legend />
      </div>
    </Stage>
  )
}

export function AnswerAnimation() {
  const steps = useMemo(() => answerSteps(), [])
  const player = usePlayer(steps, { slow: 2300 })
  const { max, lo, hi, mid, tested, answer, tries } = player.step
  const cells = Array.from({ length: max }, (_, index) => {
    const speed = index + 1
    return {
      value: speed,
      tone:
        speed === answer
          ? 'done'
          : speed === mid
            ? 'active'
            : speed in tested
              ? tested[speed]
                ? 'done'
                : 'bad'
              : speed < lo || speed > hi
                ? 'dim'
                : 'plain',
    }
  })
  const pointers =
    answer === undefined
      ? [
          { at: lo - 1, label: 'lo', tone: 'sky' },
          { at: hi - 1, label: 'hi', tone: 'violet' },
          ...(mid === null ? [] : [{ at: mid - 1, label: 'M', tone: 'pink' }]),
        ]
      : [{ at: answer - 1, label: 'answer', tone: 'emerald' }]
  return (
    <Stage title="Search the speeds, not a list" player={player} counter={tries} counterLabel="speeds tried">
      <ArrayView cells={cells} pointers={pointers} showIndex={false} />
      <p className="mt-2 text-center text-[11px] whitespace-nowrap text-slate-500">
        bananas per hour ·{' '}
        <span className="rounded bg-red-100 px-1 text-red-800">too slow</span>{' '}
        <span className="rounded bg-emerald-100 px-1 text-emerald-800">works</span>
      </p>
    </Stage>
  )
}

export function CostAnimation() {
  const steps = useMemo(() => costSteps(), [])
  const player = usePlayer(steps, { slow: 2000, fast: 600 })
  const duration = useDuration(500)
  const total = steps[0].left
  const { left, checks } = player.step
  return (
    <Stage title="One million items, halved on every check" player={player} counter={checks} counterLabel="checks">
      <div className="space-y-3">
        <div className="h-6 rounded bg-slate-100">
          <div
            className="h-6 rounded bg-sky-400 transition-all ease-out"
            style={{ width: `${left === 0 ? 0 : Math.max(0.6, (left / total) * 100)}%`, transitionDuration: duration }}
          />
        </div>
        <p className="text-center font-mono text-sm whitespace-nowrap text-slate-700">
          candidates left: <span className="font-semibold">{formatNumber(left)}</span>
        </p>
      </div>
    </Stage>
  )
}
