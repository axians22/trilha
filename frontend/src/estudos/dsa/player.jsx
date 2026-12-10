import { BackIcon, PlayIcon } from '../glyphs.jsx'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { runTrace } from './trace.js'

// Peças compartilhadas pelas animações dos estudos de DSA: a velocidade (uma só para a
// página inteira), o tocador de passos e o rastreio do código linha a linha.

const SPEEDS = [0.5, 1, 2, 4]
let speed = 1
const listeners = new Set()

function setSpeed(value) {
  speed = value
  for (const listener of listeners) listener()
}

export function useSpeed() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => speed,
    () => speed,
  )
}

export function SpeedControl() {
  const current = useSpeed()
  return (
    <div className="inline-flex items-center gap-2 text-xs">
      <span className="font-medium text-slate-500">Speed</span>
      <div className="inline-flex rounded-lg border border-slate-300 p-0.5">
        {SPEEDS.map((value) => (
          <button
            key={value}
            type="button"
            className={`cursor-pointer rounded-md px-2 py-0.5 font-medium ${current === value ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200'}`}
            onClick={() => setSpeed(value)}
          >
            {value}x
          </button>
        ))}
      </div>
    </div>
  )
}

// Duração de uma transição CSS na velocidade atual.
export function useDuration(ms) {
  return `${Math.round(ms / useSpeed())}ms`
}

// Anda pelos passos sozinho enquanto `playing`; passos `quick` duram menos.
export function usePlayer(steps, { slow = 1700, fast = 450 } = {}) {
  const current = useSpeed()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const last = steps.length - 1

  // Tocando só enquanto há passo seguinte: no fim para sozinho, sem setState dentro do efeito.
  const active = playing && index < last

  useEffect(() => {
    if (!active) return undefined
    const wait = (steps[index + 1].quick ? fast : slow) / current
    const timer = setTimeout(() => setIndex((value) => Math.min(value + 1, last)), wait)
    return () => clearTimeout(timer)
  }, [active, index, last, steps, current, slow, fast])

  return {
    index,
    step: steps[index],
    playing: active,
    atEnd: index >= last,
    play() {
      if (index >= last) setIndex(0)
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    next: () => {
      setPlaying(false)
      setIndex((value) => Math.min(value + 1, last))
    },
    back: () => {
      setPlaying(false)
      setIndex((value) => Math.max(value - 1, 0))
    },
    reset: () => {
      setPlaying(false)
      setIndex(0)
    },
    total: steps.length,
  }
}

export function Controls({ player, label = 'Play' }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {player.playing ? (
        <button type="button" className="btn btn-primary px-3 py-1 text-xs" onClick={player.pause}>
          Pause
        </button>
      ) : (
        <button type="button" className="btn btn-primary px-3 py-1 text-xs" onClick={player.play}>
          {player.atEnd ? 'Replay' : player.index === 0 ? label : 'Resume'}
        </button>
      )}
      <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={player.back} disabled={player.index === 0}>
        <BackIcon /> Back
      </button>
      <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={player.next} disabled={player.atEnd}>
        Step <PlayIcon />
      </button>
      <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={player.reset}>
        Reset
      </button>
      <span className="ml-auto font-mono text-slate-500">
        {player.index + 1}/{player.total}
      </span>
    </div>
  )
}

// Moldura das animações: título, controles, a figura, a legenda do passo e a velocidade.
export function Stage({ title, player, counter, counterLabel = 'steps', children }) {
  const step = player.step
  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-sky-900">{title}</p>
        <SpeedControl />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {step.label && <span className="rounded-md bg-white px-2 py-0.5 font-mono font-semibold text-slate-700 shadow-sm">{step.label}</span>}
        {counter !== undefined && (
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono font-semibold text-amber-900">
            {counterLabel}: {counter}
          </span>
        )}
      </div>
      <div className="min-h-24 overflow-x-auto rounded-lg bg-white p-3">{children}</div>
      <p className="min-h-10 rounded-lg border-l-4 border-pink-300 bg-white px-3 py-2 text-sm text-slate-700" aria-live="polite">
        {step.text}
      </p>
      <Controls player={player} />
    </div>
  )
}

// Código executando linha a linha: a linha atual acesa, os parâmetros e as
// variáveis daquele momento (o que mudou fica destacado) e a explicação.
export function CodeTracer({ trace, title }) {
  const steps = useMemo(() => runTrace(trace), [trace])
  const player = usePlayer(steps, { slow: 1500, fast: 1500 })
  const step = player.step
  const previous = steps[player.index - 1]?.vars ?? {}
  const params = new Set(trace.params)
  const vars = Object.entries(step.vars)

  return (
    <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-violet-900">{title ?? 'Run the code line by line'}</p>
        <SpeedControl />
      </div>
      <p className="overflow-x-auto font-mono text-xs whitespace-nowrap text-slate-600">
        <span className="font-semibold text-slate-700">Input:</span> {trace.input}
      </p>
      {/* Código à esquerda, na largura do próprio conteúdo, e os valores ao lado.
          Nada quebra no meio: listas viram casinhas que passam inteiras para a
          linha de baixo. No celular os valores descem para baixo do código. */}
      <div className="grid gap-3 md:grid-cols-[auto_minmax(0,1fr)]">
        <pre className="overflow-x-auto rounded-lg bg-slate-900 py-2 font-mono text-[11px] leading-relaxed whitespace-pre text-slate-100">
          {trace.code.map((line, number) => {
            const active = step.line === number
            return (
              <div
                key={number}
                className={`flex w-max min-w-full border-l-4 pr-3 transition-colors ${active ? 'border-amber-400 bg-amber-400/20' : 'border-transparent'}`}
              >
                <span className="w-7 shrink-0 select-none pr-2 text-right text-slate-500">{number + 1}</span>
                <span className={active ? 'text-amber-100' : ''}>{line || ' '}</span>
              </div>
            )
          })}
        </pre>
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-semibold text-slate-600">Values on this line</p>
          {vars.length === 0 ? (
            <p className="text-xs text-slate-400">Nothing running yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {vars.map(([name, value]) => {
                const changed = previous[name] !== value
                const items = step.items?.[name]
                return (
                  <li
                    key={name}
                    className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${changed ? 'border-amber-300 bg-amber-100' : 'border-slate-200 bg-white'}`}
                  >
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                      <span className="font-semibold whitespace-nowrap text-slate-800">{name}</span>
                      {params.has(name) && <span className="rounded bg-pink-100 px-1 text-[10px] font-medium text-pink-800">param</span>}
                      {name === 'depth' && <span className="rounded bg-sky-100 px-1 text-[10px] font-medium whitespace-nowrap text-sky-800">call level</span>}
                      {!items && <span className="ml-auto whitespace-nowrap text-slate-700">{value}</span>}
                    </div>
                    {items && (
                      <div className="mt-1 flex flex-wrap gap-0.5">
                        {items.length === 0 ? (
                          <span className="text-slate-400">[ ] empty</span>
                        ) : (
                          items.map((item, index) => (
                            <span key={index} className="rounded border border-slate-300 bg-white px-0.5 text-[11px] whitespace-nowrap text-slate-700">
                              {item}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <p className="min-h-10 rounded-lg border-l-4 border-violet-300 bg-white px-3 py-2 text-sm text-slate-700" aria-live="polite">
        {step.line !== null && <span className="mr-2 font-mono text-xs text-slate-400">line {step.line + 1}</span>}
        {step.note}
      </p>
      <Controls player={player} label="Run" />
    </div>
  )
}
