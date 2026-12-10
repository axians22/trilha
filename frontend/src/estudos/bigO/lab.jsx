import { BackIcon, PlayIcon } from '../glyphs.jsx'
import { useEffect, useState } from 'react'
import { formatNumber, OPTIONS, opsCount, PRACTICE, TRACES } from './complexity.js'
import { CodeTracer, SpeedControl, useDuration, useSpeed } from '../dsa/player.jsx'

// Laboratório: seis desafios em sequência. Para cada um, rode o código linha a
// linha, meça quantas operações ele faz em entradas cada vez maiores e escolha a
// complexidade.

// Barras do medidor: crescem uma depois da outra, na velocidade da página.
function Measure({ challenge, run }) {
  const speed = useSpeed()
  const duration = useDuration(700)
  const [shown, setShown] = useState(0)
  const counts = challenge.sizes.map((n) => opsCount(challenge.trace, n))
  const max = Math.max(...counts)

  // A cada medida o componente é montado de novo (key = run), então `shown` já começa em 0.
  useEffect(() => {
    if (run === 0) return undefined
    const timers = challenge.sizes.map((_, index) =>
      setTimeout(() => setShown(index + 1), (150 + index * 900) / speed),
    )
    return () => timers.forEach(clearTimeout)
  }, [run, challenge, speed])

  return (
    <div className="space-y-2 rounded-lg bg-white p-3">
      {challenge.sizes.map((n, index) => {
        const visible = index < shown
        const growth = index > 0 ? counts[index] / counts[index - 1] : null
        return (
          <div key={n} className="grid grid-cols-[3.5rem_minmax(0,1fr)_7.5rem] items-center gap-2 text-xs">
            <span className="font-mono font-semibold text-slate-600">n = {n}</span>
            <div className="h-4 rounded bg-slate-100">
              <div
                className="h-4 rounded bg-indigo-500 transition-all ease-out"
                style={{ width: visible ? `${Math.max(2, (counts[index] / max) * 100)}%` : '0%', transitionDuration: duration }}
              />
            </div>
            <span className={`text-right font-mono transition-opacity ${visible ? 'opacity-100' : 'opacity-0'}`}>
              {formatNumber(counts[index])} ops
              {growth !== null && <span className="ml-1 text-slate-400">(×{formatNumber(Math.round(growth * 10) / 10)})</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Challenge({ challenge, index, onSolved, solved }) {
  const [runs, setRuns] = useState(0)
  const [picked, setPicked] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const correct = picked === challenge.answer

  function pick(option) {
    setPicked(option)
    if (option === challenge.answer) onSolved(index)
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-pink-700">Challenge {index + 1} of {PRACTICE.length}</p>
        <p className="text-lg font-semibold">{challenge.title}</p>
      </div>

      <CodeTracer trace={TRACES[challenge.trace]} title="1. Run it and watch every line" />

      <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-emerald-900">2. Measure it with bigger inputs</p>
          <SpeedControl />
        </div>
        <Measure key={runs} challenge={challenge} run={runs} />
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-primary px-3 py-1 text-xs" onClick={() => setRuns((value) => value + 1)}>
            {runs ? 'Measure again' : 'Measure'}
          </button>
          <span className="text-xs text-slate-500">Watch the ×: how much does the work grow when n doubles?</span>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <p className="text-sm font-semibold text-amber-900">3. What is its complexity?</p>
        <div className="flex flex-wrap gap-2">
          {OPTIONS.map((option) => {
            const chosen = picked === option
            return (
              <button
                key={option}
                type="button"
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold transition-all ${
                  chosen
                    ? correct
                      ? 'scale-105 border-emerald-500 bg-emerald-100 text-emerald-800'
                      : 'animate-[bigo-shake_0.35s] border-red-400 bg-red-50 text-red-700'
                    : 'border-slate-300 bg-white hover:border-indigo-400'
                }`}
                onClick={() => pick(option)}
              >
                {option}
              </button>
            )
          })}
        </div>
        {picked && (
          <p className={`text-sm ${correct ? 'text-emerald-800' : 'text-red-700'}`} aria-live="polite">
            {correct ? `Correct: ${challenge.explanation}` : 'Not quite. Look at how the operations grew in step 2 and try again.'}
          </p>
        )}
        {!correct && (
          <button type="button" className="cursor-pointer text-xs text-slate-500 underline" onClick={() => setShowHint(true)}>
            {showHint ? challenge.hint : 'Show a hint'}
          </button>
        )}
        {solved && !picked && <p className="text-xs text-emerald-700">You already solved this one.</p>}
      </div>
    </div>
  )
}

export function PracticeLab() {
  const [current, setCurrent] = useState(0)
  const [solved, setSolved] = useState(() => new Set())
  const duration = useDuration(400)

  function markSolved(index) {
    setSolved((previous) => new Set(previous).add(index))
  }

  return (
    <div className="space-y-4">
      {/* Trilha dos desafios: cada parada acende quando é resolvida. */}
      <div className="relative">
        <div className="absolute top-4 right-4 left-4 h-1 rounded bg-slate-200" />
        <div
          className="absolute top-4 left-4 h-1 rounded bg-emerald-400 transition-all"
          style={{ width: `calc((100% - 2rem) * ${solved.size / PRACTICE.length})`, transitionDuration: duration }}
        />
        <ol className="relative flex justify-between">
          {PRACTICE.map((challenge, index) => (
            <li key={challenge.trace}>
              <button
                type="button"
                title={challenge.title}
                className={`flex size-9 cursor-pointer items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all ${
                  solved.has(index)
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                    : index === current
                      ? 'scale-110 border-indigo-500 bg-white text-indigo-700'
                      : 'border-slate-300 bg-white text-slate-500'
                }`}
                onClick={() => setCurrent(index)}
              >
                {solved.has(index) ? '✓' : index + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-center text-xs text-slate-500">
        {solved.size}/{PRACTICE.length} solved
        {solved.size === PRACTICE.length && ' · You can recognize every common complexity class.'}
      </p>

      <Challenge key={current} challenge={PRACTICE[current]} index={current} solved={solved.has(current)} onSolved={markSolved} />

      <div className="flex justify-between">
        <button type="button" className="btn btn-ghost text-xs" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          <BackIcon /> Previous
        </button>
        <button
          type="button"
          className="btn btn-primary text-xs"
          disabled={current === PRACTICE.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          Next challenge <PlayIcon />
        </button>
      </div>
    </div>
  )
}
