import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, usePlayer } from '../dsa/player.jsx'
import { DUP_NUMS, PAIR_NUMS, PAIR_TARGET, PALINDROME, palindromeSteps, pairSumSteps, removeSteps, reverseSteps } from './logic.js'

// Animações dos capítulos de Two Pointers. Cada uma recebe os passos de
// logic.js e só desenha.

// Ponteiros left/right; quando os dois caem na mesma casa, aparecem juntos.
const ends = (left, right) => [
  { at: left, label: 'L', tone: 'pink' },
  { at: right, label: 'R', tone: 'sky' },
]

// Capítulo 1: inverter trocando as pontas.
export function ReverseAnimation() {
  const steps = useMemo(() => reverseSteps(), [])
  const player = usePlayer(steps)
  const { list, left, right, swapped, done } = player.step
  const cells = list.map((value, index) => ({
    value,
    tone: done || index < left || index > right ? 'done' : swapped && (index === left || index === right) ? 'active' : 'plain',
  }))

  return (
    <Stage title="Swap the ends, walk to the middle" player={player} counter={player.step.count} counterLabel="swaps">
      <ArrayView cells={cells} pointers={done ? [] : ends(left, right).filter((pointer) => pointer.at >= 0 && pointer.at < list.length)} />
    </Stage>
  )
}

// Capítulo 2: par com soma alvo numa lista ordenada.
export function PairSumAnimation() {
  const steps = useMemo(() => pairSumSteps(), [])
  const player = usePlayer(steps, { slow: 2600 })
  const { left, right, out, sum, found } = player.step
  const gone = new Set(out)
  const cells = PAIR_NUMS.map((value, index) => ({
    value,
    tone: found && (index === left || index === right) ? 'done' : gone.has(index) ? 'dim' : index === left || index === right ? 'active' : 'plain',
  }))
  const verdict = sum === null ? null : sum === PAIR_TARGET ? '= target' : sum < PAIR_TARGET ? '< target: move L' : '> target: move R'

  return (
    <Stage title="Sorted list: the sum tells you which end to drop" player={player} counter={player.step.count} counterLabel="sums">
      <div className="space-y-3">
        <ArrayView cells={cells} pointers={ends(left, right)} />
        <div className="flex min-h-8 justify-center">
          {sum !== null && (
            <span
              className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap ${
                found ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              {PAIR_NUMS[left]} + {PAIR_NUMS[right]} = {sum} {verdict}
            </span>
          )}
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 3: palíndromo, com os caracteres pulados apagados.
export function PalindromeAnimation() {
  const steps = useMemo(() => palindromeSteps(), [])
  const player = usePlayer(steps, { slow: 2000 })
  const { left, right, skipped, matched, done, mismatch } = player.step
  const skip = new Set(skipped)
  const match = new Set(matched)
  const cells = [...PALINDROME].map((ch, index) => ({
    value: ch === ' ' ? '␣' : ch,
    tone: skip.has(index)
      ? 'dim'
      : mismatch && (index === left || index === right)
        ? 'bad'
        : match.has(index)
          ? 'done'
          : !done && (index === left || index === right)
            ? 'active'
            : 'plain',
  }))

  return (
    <Stage title="Compare from both ends, skip what is not a letter" player={player} counter={player.step.count} counterLabel="comparisons">
      <ArrayView cells={cells} pointers={done ? [] : ends(left, right)} />
    </Stage>
  )
}

// Capítulo 4: tirar repetidos no lugar, com slow e fast andando no mesmo sentido.
export function RemoveAnimation() {
  const steps = useMemo(() => removeSteps(), [])
  const player = usePlayer(steps)
  const { nums, slow, fast, wrote, done } = player.step
  const cells = nums.map((value, index) => ({
    value,
    tone: index <= slow ? (wrote && index === slow ? 'active' : 'done') : done ? 'dim' : index === fast ? 'warn' : 'plain',
  }))
  const pointers = [{ at: slow, label: 'slow', tone: 'emerald' }]
  if (fast !== null) pointers.push({ at: fast, label: 'fast', tone: 'amber' })

  return (
    <Stage title="slow writes, fast scouts" player={player} counter={player.step.count} counterLabel="unique values">
      <div className="space-y-2">
        <ArrayView cells={cells} pointers={pointers} />
        <p className="text-center text-xs text-slate-500">
          <span className="font-semibold text-emerald-700">green</span>: the unique part so far (positions 0 to slow). Input:{' '}
          <span className="font-mono whitespace-nowrap">[{DUP_NUMS.join(', ')}]</span>
        </p>
      </div>
    </Stage>
  )
}
