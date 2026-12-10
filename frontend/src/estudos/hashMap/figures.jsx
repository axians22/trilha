import { useMemo } from 'react'
import { ArrayView } from '../dsa/ui.jsx'
import { Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { bucketSteps, countSteps, DUP_NUMS, duplicateSteps, PAIR_NUMS, tradeoffSteps, twoSumSteps, WORDS } from './logic.js'

// Animações dos capítulos de Hash Map e Set. Cada uma recebe os passos de
// logic.js e só desenha.

// Um mapa desenhado como linhas chave → valor; a linha `active` fica acesa.
function MapRows({ title, rows, active, match, empty = 'empty' }) {
  const duration = useDuration(300)
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs font-semibold text-slate-600">{title}</p>
      {rows.length === 0 ? (
        <p className="font-mono text-xs text-slate-400">{empty}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {rows.map((row) => {
            const tone =
              match === row.key
                ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                : active === row.key
                  ? 'border-pink-400 bg-pink-100 text-pink-900'
                  : 'border-slate-300 bg-white text-slate-700'
            return (
              <li
                key={row.key}
                className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap transition-all ${tone}`}
                style={{ transitionDuration: duration }}
              >
                {row.key} → {row.value}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// Capítulo 1: os baldes enchendo pela conta do hash, e a busca direto no balde.
export function BucketAnimation() {
  const steps = useMemo(() => bucketSteps(), [])
  const player = usePlayer(steps, { slow: 2400 })
  const duration = useDuration(300)
  const step = player.step

  return (
    <Stage title="Keys go straight to their bucket" player={player} counter={step.count} counterLabel="work for this operation">
      <div className="space-y-3">
        <div className="flex min-h-8 flex-wrap items-center justify-center gap-2 font-mono text-xs">
          {step.key && (
            <>
              <span className="rounded-md border border-pink-300 bg-pink-50 px-2 py-1 font-semibold whitespace-nowrap text-pink-800">
                hash("{step.key}")
              </span>
              <span className="rounded-md border border-violet-300 bg-violet-50 px-2 py-1 whitespace-nowrap text-violet-900">{step.calc}</span>
            </>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {step.buckets.map((bucket, index) => {
            const target = step.target === index
            const dimmed = step.lookup && !target
            return (
              <div key={index} className="flex min-w-0 flex-col items-center gap-1">
                <div
                  className={`flex min-h-24 w-full flex-col items-center gap-1 rounded-md border-2 p-1 transition-all ${
                    target
                      ? 'border-pink-400 bg-pink-50'
                      : dimmed
                        ? 'border-dashed border-slate-200 bg-white opacity-50'
                        : 'border-sky-200 bg-sky-50'
                  }`}
                  style={{ transitionDuration: duration }}
                >
                  {bucket.map((entry, position) => {
                    const found = target && step.found === position
                    const checking = target && step.checking === position
                    return (
                      <span
                        key={entry.key}
                        className={`w-full rounded border px-0.5 text-center font-mono text-[10px] font-semibold whitespace-nowrap transition-all ${
                          found
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                            : checking
                              ? 'border-amber-400 bg-amber-100 text-amber-900'
                              : 'border-sky-300 bg-white text-sky-900'
                        }`}
                        style={{ transitionDuration: duration }}
                      >
                        {entry.key}:{entry.value}
                      </span>
                    )
                  })}
                </div>
                <span className="font-mono text-[10px] text-slate-400">{index}</span>
              </div>
            )
          })}
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 2: contar palavras com o mapa crescendo ao lado.
export function CountAnimation() {
  const steps = useMemo(() => countSteps(), [])
  const player = usePlayer(steps)
  const step = player.step
  const cells = WORDS.map((word, index) => ({
    value: word,
    tone: step.pointer === null ? 'plain' : index === step.pointer ? 'active' : index < step.pointer ? 'done' : 'plain',
  }))

  return (
    <Stage title="Count every word in one pass" player={player} counter={step.count} counterLabel="lookups">
      <div className="space-y-4">
        <ArrayView cells={cells} pointers={step.pointer === null ? [] : [{ at: step.pointer, label: 'i', tone: 'pink' }]} />
        <MapRows title="counts (word → count)" rows={step.rows} active={step.changed} />
      </div>
    </Stage>
  )
}

// Capítulo 3: procurar repetidos guardando o que já passou num conjunto.
export function DuplicateAnimation() {
  const steps = useMemo(() => duplicateSteps(), [])
  const player = usePlayer(steps)
  const duration = useDuration(300)
  const step = player.step
  const cells = DUP_NUMS.map((value, index) => ({
    value,
    tone:
      step.hit !== null && (index === step.pointer || index === step.first)
        ? 'bad'
        : index === step.pointer
          ? 'active'
          : step.pointer !== null && index < step.pointer
            ? 'done'
            : 'plain',
  }))

  return (
    <Stage title="Remember what you have seen" player={player} counter={step.count} counterLabel="checks">
      <div className="space-y-4">
        <ArrayView cells={cells} pointers={step.pointer === null ? [] : [{ at: step.pointer, label: 'x', tone: 'pink' }]} />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-600">seen (a set)</p>
          <div className="flex min-h-8 flex-wrap gap-1.5">
            {step.seen.length === 0 && <span className="font-mono text-xs text-slate-400">empty</span>}
            {step.seen.map((value) => (
              <span
                key={value}
                className={`rounded-full border px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  step.hit === value ? 'border-red-400 bg-red-100 text-red-800' : 'border-violet-300 bg-violet-50 text-violet-900'
                }`}
                style={{ transitionDuration: duration }}
              >
                {value}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Stage>
  )
}

// Capítulo 4: Two Sum, perguntando ao mapa pelo par que falta.
export function TwoSumAnimation() {
  const steps = useMemo(() => twoSumSteps(), [])
  const player = usePlayer(steps, { slow: 2200 })
  const step = player.step
  const cells = PAIR_NUMS.map((value, index) => ({
    value,
    tone: step.answer?.includes(index)
      ? 'done'
      : index === step.pointer
        ? 'active'
        : step.pointer !== null && index < step.pointer
          ? 'dim'
          : 'plain',
  }))

  return (
    <Stage title="Ask the map for the missing partner" player={player} counter={step.count} counterLabel="lookups">
      <div className="space-y-4">
        <ArrayView cells={cells} pointers={step.pointer === null ? [] : [{ at: step.pointer, label: 'i', tone: 'pink' }]} />
        <div className="flex min-h-7 justify-center">
          {step.need !== null && (
            <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap text-amber-900">
              need = {step.need}
            </span>
          )}
        </div>
        <MapRows title="seen (value → index)" rows={step.rows} match={step.match} />
      </div>
    </Stage>
  )
}

// Capítulo 5: força bruta (todos os pares) contra o mapa, com o custo de cada um.
export function TradeoffAnimation() {
  const steps = useMemo(() => tradeoffSteps(), [])
  const player = usePlayer(steps)
  const step = player.step
  const pair = step.pair ?? []
  const cells = PAIR_NUMS.map((value, index) => ({
    value,
    tone: pair.includes(index) ? (step.hit ? 'done' : 'warn') : 'plain',
  }))
  const brute = step.mode === 'brute'

  return (
    <Stage title="Same answer, different price" player={player} counter={step.count} counterLabel={brute ? 'pair checks' : 'lookups'}>
      <div className="space-y-4">
        <ArrayView
          cells={cells}
          pointers={
            brute && pair.length === 2
              ? [
                  { at: pair[0], label: 'i', tone: 'pink' },
                  { at: pair[1], label: 'j', tone: 'sky' },
                ]
              : []
          }
        />
        <div className="grid gap-2 text-xs sm:grid-cols-2">
          <div className={`rounded-lg border p-2 ${brute ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-white'}`}>
            <p className="font-semibold text-amber-900">Brute force</p>
            <p className="font-mono whitespace-nowrap text-slate-700">time O(n²), memory O(1)</p>
          </div>
          <div className={`rounded-lg border p-2 ${brute ? 'border-slate-200 bg-white' : 'border-emerald-300 bg-emerald-50'}`}>
            <p className="font-semibold text-emerald-900">Hash map</p>
            <p className="font-mono whitespace-nowrap text-slate-700">time O(n), memory O(n)</p>
            {!brute && <p className="font-mono whitespace-nowrap text-slate-500">entries stored: {step.memory}</p>}
          </div>
        </div>
      </div>
    </Stage>
  )
}
