import { BackIcon, PlayIcon } from '../glyphs.jsx'
import { useState } from 'react'
import { Box, Bullets } from '../ui.jsx'
import { CodeTracer, useDuration } from './player.jsx'

// Blocos visuais comuns aos estudos de DSA.

// Cores dos destaques: cada uma é uma classe inteira (o Tailwind só gera classes escritas por extenso).
const CELL_TONES = {
  plain: 'border-sky-300 bg-sky-100 text-sky-900',
  active: 'border-pink-400 bg-pink-100 text-pink-900',
  window: 'border-violet-400 bg-violet-100 text-violet-900',
  done: 'border-emerald-500 bg-emerald-100 text-emerald-900',
  dim: 'border-slate-200 bg-slate-50 text-slate-300',
  warn: 'border-amber-400 bg-amber-100 text-amber-900',
  bad: 'border-red-400 bg-red-100 text-red-800',
}

const POINTER_TONES = {
  pink: 'text-pink-600',
  sky: 'text-sky-600',
  violet: 'text-violet-600',
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
}

// Um array desenhado em casinhas, com o índice embaixo e ponteiros em cima.
// cells: [{ value, tone }] (tone em CELL_TONES); pointers: [{ at, label, tone }].
export function ArrayView({ cells, pointers = [], showIndex = true, size = 'md' }) {
  const duration = useDuration(300)
  const box = size === 'sm' ? 'h-7 min-w-7 text-[11px]' : 'h-10 min-w-10 text-xs'
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {cells.map((cell, index) => {
        const here = pointers.filter((pointer) => pointer.at === index)
        return (
          <div key={index} className="flex flex-col items-center gap-0.5">
            <div className="flex h-4 items-end gap-0.5">
              {here.map((pointer) => (
                <span key={pointer.label} className={`font-mono text-[10px] leading-none font-bold whitespace-nowrap ${POINTER_TONES[pointer.tone ?? 'pink']}`}>
                  {pointer.label}↓
                </span>
              ))}
            </div>
            <div
              className={`flex items-center justify-center rounded-md border px-1.5 font-mono font-semibold whitespace-nowrap transition-all ${box} ${CELL_TONES[cell.tone ?? 'plain']}`}
              style={{ transitionDuration: duration }}
            >
              {cell.value}
            </div>
            {showIndex && <span className="font-mono text-[10px] text-slate-400">{index}</span>}
          </div>
        )
      })}
    </div>
  )
}

// "Como reconhecer" e "Onde aparece", lado a lado.
export function Recognize({ signs, examples, signsTitle = 'How to recognize it', examplesTitle = 'Where you see it' }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Box tone="green" title={signsTitle}>
        <Bullets items={signs} check />
      </Box>
      <Box tone="yellow" title={examplesTitle}>
        <Bullets items={examples} />
      </Box>
    </div>
  )
}

// Laboratório de múltipla escolha: uma trilha de desafios; em cada um, rode o
// código linha a linha (e veja a figura, se houver) e responda.
// challenges: [{ title, trace, question, options, answer, explanation, hint, Figure? }]
function Challenge({ challenge, index, total, solved, onSolved }) {
  const [picked, setPicked] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const correct = picked === challenge.answer
  const { Figure } = challenge

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium tracking-wide text-pink-700 uppercase">
          Challenge {index + 1} of {total}
        </p>
        <p className="text-lg font-semibold">{challenge.title}</p>
      </div>
      {Figure && <Figure />}
      <CodeTracer trace={challenge.trace} title="Run it and watch every line" />
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <p className="text-sm font-semibold text-amber-900">{challenge.question}</p>
        <div className="flex flex-wrap gap-2">
          {challenge.options.map((option) => {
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
                onClick={() => {
                  setPicked(option)
                  if (option === challenge.answer) onSolved(index)
                }}
              >
                {option}
              </button>
            )
          })}
        </div>
        {picked && (
          <p className={`text-sm ${correct ? 'text-emerald-800' : 'text-red-700'}`} aria-live="polite">
            {correct ? `Correct: ${challenge.explanation}` : 'Not quite. Run the code again and watch the values, then try another answer.'}
          </p>
        )}
        {!correct && challenge.hint && (
          <button type="button" className="cursor-pointer text-xs text-slate-500 underline" onClick={() => setShowHint(true)}>
            {showHint ? challenge.hint : 'Show a hint'}
          </button>
        )}
        {solved && !picked && <p className="text-xs text-emerald-700">You already solved this one.</p>}
      </div>
    </div>
  )
}

export function ChoiceLab({ challenges }) {
  const [current, setCurrent] = useState(0)
  const [solved, setSolved] = useState(() => new Set())
  const duration = useDuration(400)

  return (
    <div className="space-y-4">
      {/* Trilha dos desafios: cada parada acende quando é resolvida. */}
      <div className="relative">
        <div className="absolute top-4 right-4 left-4 h-1 rounded bg-slate-200" />
        <div
          className="absolute top-4 left-4 h-1 rounded bg-emerald-400 transition-all"
          style={{ width: `calc((100% - 2rem) * ${solved.size / challenges.length})`, transitionDuration: duration }}
        />
        <ol className="relative flex justify-between">
          {challenges.map((challenge, index) => (
            <li key={challenge.title}>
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
        {solved.size}/{challenges.length} solved
      </p>
      <Challenge
        key={current}
        challenge={challenges[current]}
        index={current}
        total={challenges.length}
        solved={solved.has(current)}
        onSolved={(index) => setSolved((previous) => new Set(previous).add(index))}
      />
      <div className="flex justify-between">
        <button type="button" className="btn btn-ghost text-xs" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          <BackIcon /> Previous
        </button>
        <button type="button" className="btn btn-primary text-xs" disabled={current === challenges.length - 1} onClick={() => setCurrent(current + 1)}>
          Next challenge <PlayIcon />
        </button>
      </div>
    </div>
  )
}
