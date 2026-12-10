import { useMemo, useState } from 'react'
import {
  arraySteps,
  constantSteps,
  exponentialSteps,
  formatNumber,
  GROWTH,
  linearSteps,
  logSteps,
  pairs,
  quadraticSteps,
  spaceSteps,
} from './complexity.js'
import { SpeedControl, Stage, useDuration, usePlayer } from '../dsa/player.jsx'
import { ArrayView } from '../dsa/ui.jsx'

// Animações dos capítulos. Cada uma recebe os passos de complexity.js e só desenha.

// Cor de cada curva, na ordem de GROWTH (da mais barata para a mais cara).
export const CURVE_COLORS = {
  constant: { stroke: 'stroke-emerald-500', fill: 'fill-emerald-500', bg: 'bg-emerald-500', text: 'text-emerald-700' },
  log: { stroke: 'stroke-sky-500', fill: 'fill-sky-500', bg: 'bg-sky-500', text: 'text-sky-700' },
  linear: { stroke: 'stroke-indigo-500', fill: 'fill-indigo-500', bg: 'bg-indigo-500', text: 'text-indigo-700' },
  nlogn: { stroke: 'stroke-pink-500', fill: 'fill-pink-500', bg: 'bg-pink-500', text: 'text-pink-700' },
  quadratic: { stroke: 'stroke-amber-500', fill: 'fill-amber-500', bg: 'bg-amber-500', text: 'text-amber-700' },
  exponential: { stroke: 'stroke-red-500', fill: 'fill-red-500', bg: 'bg-red-500', text: 'text-red-700' },
}

// Fileira de caixas: abertas, ponteiro em cima e a encontrada em verde.
function BoxRow({ step }) {
  const duration = useDuration(300)
  const small = step.size > 12
  const open = new Set(step.open)
  return (
    <div className={`flex flex-wrap justify-center ${small ? 'gap-1' : 'gap-2'}`}>
      {Array.from({ length: step.size }, (_, index) => {
        const isFound = step.found === index
        const isOpen = open.has(index)
        const isPointer = step.pointer === index
        return (
          <div key={index} className="flex flex-col items-center gap-1">
            <span
              className={`text-pink-600 transition-opacity ${small ? 'text-[8px]' : 'text-xs'} ${isPointer ? 'opacity-100' : 'opacity-0'}`}
              style={{ transitionDuration: duration }}
            >
              ▼
            </span>
            <div
              className={`flex items-center justify-center rounded-md border font-mono font-semibold transition-all ${
                small ? 'size-5 text-[8px]' : 'size-10 text-xs'
              } ${
                isFound
                  ? 'scale-110 border-emerald-500 bg-emerald-100 text-emerald-800'
                  : isOpen
                    ? 'border-slate-300 bg-slate-100 text-slate-400'
                    : 'border-sky-300 bg-sky-100 text-sky-800'
              }`}
              style={{ transitionDuration: duration }}
            >
              {isFound ? '★' : isOpen ? '·' : step.hidden ? '?' : ''}
            </div>
            {!small && <span className="font-mono text-[10px] text-slate-400">{index}</span>}
          </div>
        )
      })}
    </div>
  )
}

// O(1): o pedido list[i], a conta do endereço e o salto em arco direto para a caixa.
export function ConstantAnimation() {
  const steps = useMemo(() => constantSteps(), [])
  const player = usePlayer(steps, { slow: 2600 })
  const duration = useDuration(500)
  const { phase, size, index, n, start } = player.step
  const shownIndex = Math.round((index / (n - 1)) * (size - 1))
  const asked = phase !== 'idle'
  const calculated = phase === 'calc' || phase === 'jump' || phase === 'found'
  const jumped = phase === 'jump' || phase === 'found'
  const small = size > 12
  // Centro de cada caixa em % da largura (as colunas da grade têm o mesmo tamanho).
  const center = (slot) => ((slot + 0.5) / size) * 100

  return (
    <Stage title="Jump straight to the item: no searching" player={player} counter={player.step.count}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-sm">
          <span
            className={`rounded-md border px-2 py-1 font-semibold transition-all ${asked ? 'border-pink-300 bg-pink-50 text-pink-800' : 'border-transparent text-transparent'}`}
            style={{ transitionDuration: duration }}
          >
            list[{index}]
          </span>
          <span
            className={`rounded-md border px-2 py-1 transition-all ${calculated ? 'border-violet-300 bg-violet-50 text-violet-900' : 'border-transparent text-transparent'}`}
            style={{ transitionDuration: duration }}
          >
            address = {start} + {index} × 1 = <strong>{start + index}</strong>
          </span>
        </div>

        <div className="relative pt-12">
          {/* O salto: um arco só, do início da lista até a caixa pedida. */}
          <svg className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={`M ${center(0)} 38 Q ${(center(0) + center(shownIndex)) / 2} -18 ${center(shownIndex)} 38`}
              fill="none"
              className="stroke-pink-500 transition-opacity"
              strokeWidth="2"
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: jumped ? 1 : 0, transitionDuration: duration }}
            />
          </svg>
          <span
            className={`absolute top-0 text-xs font-semibold text-pink-600 transition-all ${
              !jumped ? '' : shownIndex > size * 0.75 ? '-translate-x-full' : '-translate-x-1/2'
            }`}
            style={{ left: `${jumped ? center(shownIndex) : 0}%`, opacity: asked ? 1 : 0, transitionDuration: duration }}
          >
            {jumped ? 'jump!' : 'start'}
          </span>
          <div className={`grid ${small ? 'gap-px' : 'gap-2'}`} style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
            {Array.from({ length: size }, (_, slot) => {
              const target = slot === shownIndex
              const skipped = jumped && slot < shownIndex
              return (
                <div key={slot} className="flex flex-col items-center gap-1">
                  <div
                    className={`flex w-full items-center justify-center rounded-md border font-mono font-semibold transition-all ${small ? 'h-6 text-[8px]' : 'h-11 text-xs'} ${
                      target && jumped
                        ? 'scale-110 border-emerald-500 bg-emerald-100 text-emerald-800'
                        : target && calculated
                          ? 'border-pink-400 bg-pink-50 text-pink-700'
                          : skipped
                            ? 'border-dashed border-slate-300 bg-white text-slate-300'
                            : 'border-sky-300 bg-sky-100 text-sky-800'
                    }`}
                    style={{ transitionDuration: duration }}
                  >
                    {target && phase === 'found' ? '★' : ''}
                  </div>
                  {!small && <span className="font-mono text-[10px] text-slate-400">{slot}</span>}
                  {!small && <span className="font-mono text-[9px] text-slate-300">@{start + slot}</span>}
                </div>
              )
            })}
          </div>
          {small && (
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
              <span>0</span>
              <span>… 800 slots …</span>
              <span>{n - 1}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-medium text-emerald-900">slots opened: {jumped ? 1 : 0}</span>
          <span className="rounded-md border border-dashed border-slate-300 px-2 py-0.5 font-medium text-slate-500">
            slots skipped: {jumped ? index : 0}
          </span>
        </div>
      </div>
    </Stage>
  )
}

export function LinearAnimation() {
  const steps = useMemo(() => linearSteps(), [])
  const player = usePlayer(steps)
  return (
    <Stage title="Open the boxes one by one" player={player} counter={player.step.count}>
      <BoxRow step={player.step} />
    </Stage>
  )
}

export function LogAnimation() {
  const steps = useMemo(() => logSteps(), [])
  const player = usePlayer(steps)
  const duration = useDuration(400)
  const { low, high } = player.step
  return (
    <Stage title="Guess the number by cutting the range in half" player={player} counter={player.step.count} counterLabel="questions">
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
        {Array.from({ length: 16 }, (_, index) => {
          const value = index + 1
          const inside = value >= low && value <= high
          const answer = low === high && value === low
          return (
            <div
              key={value}
              className={`flex h-9 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-all ${
                answer
                  ? 'scale-110 border-emerald-500 bg-emerald-100 text-emerald-800'
                  : inside
                    ? 'border-sky-300 bg-sky-100 text-sky-800'
                    : 'border-slate-200 bg-slate-50 text-slate-300 line-through'
              }`}
              style={{ transitionDuration: duration }}
            >
              {value}
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-center font-mono text-xs text-slate-500">
        candidates left: {high - low + 1}
      </p>
    </Stage>
  )
}

// Pessoas em círculo; cada linha é um aperto de mão (uma comparação).
export function QuadraticAnimation() {
  const steps = useMemo(() => quadraticSteps(), [])
  const player = usePlayer(steps, { fast: 380 })
  const { n, lines } = player.step
  const points = Array.from({ length: n }, (_, index) => {
    const angle = (index / n) * Math.PI * 2 - Math.PI / 2
    return [100 + Math.cos(angle) * 78, 100 + Math.sin(angle) * 78]
  })
  const drawn = pairs(n).slice(0, lines)
  const latest = drawn.at(-1)
  return (
    <Stage title="Everyone shakes hands with everyone" player={player} counter={player.step.count} counterLabel="handshakes">
      <svg viewBox="0 0 200 200" className="mx-auto h-56 w-56" aria-hidden="true">
        {drawn.map(([a, b], index) => {
          const isLatest = latest && a === latest[0] && b === latest[1] && n === 6
          return (
            <line
              key={`${a}-${b}`}
              x1={points[a][0]}
              y1={points[a][1]}
              x2={points[b][0]}
              y2={points[b][1]}
              className={isLatest ? 'stroke-pink-500' : n > 6 ? 'stroke-amber-400' : 'stroke-sky-400'}
              strokeWidth={isLatest ? 2.5 : 1.2}
              opacity={index < drawn.length ? 1 : 0}
            />
          )
        })}
        {points.map(([x, y], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r={n > 6 ? 9 : 12} className="fill-indigo-100 stroke-indigo-500" strokeWidth="1.5" />
            <text x={x} y={y + 3.5} textAnchor="middle" className="fill-indigo-900 font-mono text-[10px] font-semibold">
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
    </Stage>
  )
}

// Cada linha tem o dobro de pontinhos da anterior.
export function ExponentialAnimation() {
  const steps = useMemo(() => exponentialSteps(), [])
  const player = usePlayer(steps)
  const duration = useDuration(300)
  return (
    <Stage title="Every extra item doubles the work" player={player} counter={formatNumber(player.step.count)} counterLabel="operations">
      <div className="space-y-1.5">
        {Array.from({ length: 7 }, (_, n) => {
          const visible = n < player.step.rows
          return (
            <div
              key={n}
              className={`flex items-center gap-2 transition-opacity ${visible ? 'opacity-100' : 'opacity-0'}`}
              style={{ transitionDuration: duration }}
            >
              <span className="w-24 shrink-0 font-mono text-[11px] text-slate-500">
                n={n} → {2 ** n}
              </span>
              <div className="flex flex-wrap gap-0.5">
                {Array.from({ length: 2 ** n }, (__, dot) => (
                  <span key={dot} className={`size-2 rounded-full ${n === player.step.rows - 1 ? 'bg-red-500' : 'bg-red-200'}`} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </Stage>
  )
}

// Merge sort em níveis: log n níveis, cada um mexe nos n itens.
const MERGE_LEVELS = [
  { groups: [[5, 2, 4, 1, 8, 7, 3, 6]], text: 'Start with 8 items. Merge sort splits the list in half until every piece has one item.' },
  { groups: [[5, 2, 4, 1], [8, 7, 3, 6]], text: 'Split once: 2 pieces of 4.' },
  { groups: [[5, 2], [4, 1], [8, 7], [3, 6]], text: 'Split again: 4 pieces of 2.' },
  { groups: [[5], [2], [4], [1], [8], [7], [3], [6]], text: 'Split again: 8 pieces of 1. That took log₂ 8 = 3 levels.' },
  { groups: [[2, 5], [1, 4], [7, 8], [3, 6]], merge: true, text: 'Now merge back in pairs. Merging this level touches all 8 items.' },
  { groups: [[1, 2, 4, 5], [3, 6, 7, 8]], merge: true, text: 'Merge again: once more, all 8 items are touched.' },
  { groups: [[1, 2, 3, 4, 5, 6, 7, 8]], merge: true, text: 'Last merge: sorted. 3 levels × 8 items = 24 steps, about n × log n.' },
]

export function MergeLevelsAnimation() {
  const steps = useMemo(
    () => MERGE_LEVELS.map((level, index) => ({ ...level, label: 'n = 8', level: index })),
    [],
  )
  const player = usePlayer(steps)
  const duration = useDuration(350)
  const work = Math.max(0, player.index - 3) * 8
  return (
    <Stage title="Split in half, then merge level by level" player={player} counter={work} counterLabel="items merged">
      <div className="space-y-2">
        {steps.slice(0, player.index + 1).map((level) => (
          <div key={level.level} className="flex flex-wrap justify-center gap-2">
            {level.groups.map((group, index) => (
              <div
                key={index}
                className={`flex gap-0.5 rounded-md border p-0.5 transition-colors ${
                  level.level === player.index
                    ? level.merge
                      ? 'border-emerald-400 bg-emerald-50'
                      : 'border-violet-400 bg-violet-50'
                    : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
                style={{ transitionDuration: duration }}
              >
                {group.map((value) => (
                  <span key={value} className="flex size-6 items-center justify-center rounded bg-white font-mono text-xs font-semibold text-slate-700">
                    {value}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Stage>
  )
}

// Gráfico das curvas: n cresce passo a passo e cada curva vai sendo desenhada.
const MAX_N = 20
const Y_MAX = 60
// Área do gráfico dentro do viewBox 300×190.
// `zero` fica 8 unidades acima do eixo: assim a linha do O(1) e o começo das
// curvas não encostam no eixo (colados, davam a impressão de eixo torto).
const PLOT = { left: 34, right: 290, top: 16, bottom: 166, zero: 158 }
const toX = (n) => PLOT.left + ((n - 1) / (MAX_N - 1)) * (PLOT.right - PLOT.left)
const toY = (value) => PLOT.zero - (value / Y_MAX) * (PLOT.zero - PLOT.top)

// A curva vai até n com pontos bem juntos e sem achatar nada: o que passa do
// topo é cortado pelo clipPath, então a linha sai reta pela borda.
function curvePath(f, upTo) {
  const points = []
  for (let n = 1; n <= upTo + 1e-9; n += 0.05) {
    const value = f(n)
    points.push(`${toX(n).toFixed(2)},${toY(value).toFixed(2)}`)
    if (value > Y_MAX * 1.5) break
  }
  return points.join(' ')
}

const X_TICKS = [1, 5, 10, 15, 20]
const Y_TICKS = [0, 20, 40, 60]

export function GrowthChart() {
  const steps = useMemo(
    () =>
      Array.from({ length: MAX_N }, (_, index) => {
        const n = index + 1
        return {
          n,
          label: `n = ${n}`,
          quick: n > 1 && n < MAX_N,
          text:
            n === 1
              ? 'Every curve starts close together: with tiny inputs, all algorithms look fast.'
              : n < 8
                ? `n = ${n}: O(2ⁿ) and O(n²) are already pulling away.`
                : n < MAX_N
                  ? `n = ${n}: O(2ⁿ) left the chart long ago; O(n²) = ${n * n}.`
                  : 'At n = 20, O(1) is still 1, O(log n) ≈ 4, O(n) = 20, O(n²) = 400 and O(2ⁿ) is over a million.',
        }
      }),
    [],
  )
  const player = usePlayer(steps, { slow: 1800, fast: 380 })
  const { n } = player.step
  return (
    <Stage title="How the number of steps grows with n" player={player}>
      <div className="grid gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-center">
        <svg viewBox="0 0 300 190" className="w-full select-none" aria-hidden="true">
          <defs>
            <clipPath id="bigo-plot">
              <rect x={PLOT.left} y={PLOT.top} width={PLOT.right - PLOT.left} height={PLOT.bottom - PLOT.top} />
            </clipPath>
          </defs>
          {Y_TICKS.map((value) => (
            <g key={`y${value}`}>
              <line x1={PLOT.left} x2={PLOT.right} y1={toY(value)} y2={toY(value)} className="stroke-slate-100" shapeRendering="crispEdges" />
              <text x={PLOT.left - 4} y={toY(value) + 3} textAnchor="end" className="fill-slate-400 font-mono text-[8px]">
                {value}
              </text>
            </g>
          ))}
          {X_TICKS.map((value) => (
            <g key={`x${value}`}>
              <line x1={toX(value)} x2={toX(value)} y1={PLOT.top} y2={PLOT.bottom} className="stroke-slate-100" shapeRendering="crispEdges" />
              <text x={toX(value)} y={PLOT.bottom + 11} textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                {value}
              </text>
            </g>
          ))}
          <line x1={PLOT.left} y1={PLOT.top} x2={PLOT.left} y2={PLOT.bottom} className="stroke-slate-400" strokeWidth="0.8" shapeRendering="crispEdges" />
          <line x1={PLOT.left} y1={PLOT.bottom} x2={PLOT.right} y2={PLOT.bottom} className="stroke-slate-400" strokeWidth="0.8" shapeRendering="crispEdges" />
          <text x={PLOT.right} y="188" textAnchor="end" className="fill-slate-400 text-[8px]">
            n (input size) →
          </text>
          <text x={PLOT.left} y="10" className="fill-slate-400 text-[8px]">
            steps
          </text>
          <g clipPath="url(#bigo-plot)">
            {GROWTH.map((item) => (
              <polyline
                key={item.id}
                points={curvePath(item.f, n)}
                fill="none"
                className={CURVE_COLORS[item.id].stroke}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>
          {/* Seta no topo para as curvas que já saíram do gráfico. */}
          {GROWTH.filter((item) => item.f(n) > Y_MAX).map((item) => {
            let edge = 1
            while (item.f(edge) < Y_MAX) edge += 0.05
            return (
              <text key={item.id} x={toX(edge)} y={PLOT.top - 2} textAnchor="middle" className={`${CURVE_COLORS[item.id].fill} text-[8px] font-bold`}>
                ↑
              </text>
            )
          })}
        </svg>
        <ul className="space-y-1 text-xs">
          {GROWTH.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${CURVE_COLORS[item.id].bg}`} />
              <span className={`w-20 font-mono font-semibold ${CURVE_COLORS[item.id].text}`}>{item.label}</span>
              <span className="ml-auto font-mono text-slate-700">{formatNumber(Math.round(item.f(n) * 10) / 10)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Stage>
  )
}

// Corrida de barras: escolha n e veja o tamanho do trabalho (escala logarítmica).
const SIZES = [10, 100, 1000]

function opsLabel(item, n) {
  if (item.id === 'exponential') return n === 10 ? '1,024' : n === 100 ? '≈ 1.3 × 10³⁰' : '≈ 1.1 × 10³⁰¹'
  const value = item.f(n)
  return item.id === 'log' || item.id === 'nlogn' ? `≈ ${formatNumber(Math.round(value))}` : formatNumber(value)
}

export function BarRace() {
  const [n, setN] = useState(10)
  const duration = useDuration(900)
  // Expoente de 10 de cada valor; 2ⁿ usa n·log10(2) para não estourar.
  const magnitude = (item) => (item.id === 'exponential' ? n * Math.log10(2) : Math.log10(Math.max(item.f(n), 1)))
  const top = 12
  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-sky-900">Pick an input size and race the classes</p>
        <SpeedControl />
      </div>
      <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-xs">
        {SIZES.map((size) => (
          <button
            key={size}
            type="button"
            className={`cursor-pointer rounded-md px-3 py-1 font-medium ${n === size ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200'}`}
            onClick={() => setN(size)}
          >
            n = {formatNumber(size)}
          </button>
        ))}
      </div>
      <div className="space-y-2 rounded-lg bg-white p-3">
        {GROWTH.map((item) => {
          const width = Math.min(100, Math.max(2, (magnitude(item) / top) * 100))
          return (
            <div key={item.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_7rem] items-center gap-2 text-xs">
              <span className={`font-mono font-semibold ${CURVE_COLORS[item.id].text}`}>{item.label}</span>
              <div className="h-4 rounded bg-slate-100">
                <div
                  className={`h-4 rounded transition-all ease-out ${CURVE_COLORS[item.id].bg} ${magnitude(item) > top ? 'animate-pulse' : ''}`}
                  style={{ width: `${width}%`, transitionDuration: duration }}
                />
              </div>
              <span className="text-right font-mono text-slate-700">{opsLabel(item, n)}</span>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-slate-500">
        The bars use a logarithmic scale (each tick is 10 times bigger), or O(n²) and O(2ⁿ) would not fit on any screen. A pulsing bar is off the chart.
      </p>
    </div>
  )
}

// Memória extra: a entrada (que não conta) em cima e, embaixo, o que o código pede:
// caixinhas de variáveis, um array novo ou as chamadas empilhadas.
export function SpaceAnimation() {
  const steps = useMemo(() => spaceSteps(), [])
  const player = usePlayer(steps, { slow: 2300, fast: 650 })
  const duration = useDuration(300)
  const step = player.step
  return (
    <Stage title="Count only the memory the code adds" player={player} counter={step.count} counterLabel="extra slots">
      <div className="space-y-3">
        {step.input && (
          <div className="space-y-1">
            <p className="text-center text-xs font-medium text-slate-500">Input list (already in memory, not counted)</p>
            <ArrayView size="sm" cells={step.input.map((value) => ({ value, tone: 'dim' }))} />
          </div>
        )}
        <div className="space-y-2 rounded-lg border border-dashed border-amber-300 bg-amber-50/40 p-2">
          <p className="text-center text-xs font-semibold text-amber-900">
            {step.scene === 'stack' ? 'Call stack (newest call on top)' : 'Extra memory created by the function'}
          </p>
          {step.scene === 'loop' && (
            <div className="flex min-h-9 flex-wrap justify-center gap-2">
              {step.vars.map(([name, value]) => (
                <span key={name} className="rounded-md border border-amber-400 bg-white px-2 py-1 font-mono text-xs whitespace-nowrap text-amber-900">
                  {name} = {value}
                </span>
              ))}
            </div>
          )}
          {step.scene === 'copy' &&
            (step.copy.length === 0 ? (
              <p className="py-2 text-center font-mono text-xs text-slate-400">copy = [ ] (empty)</p>
            ) : (
              <ArrayView size="sm" cells={step.copy.map((value) => ({ value, tone: 'warn' }))} />
            ))}
          {step.scene === 'stack' && (
            <div className="mx-auto flex min-h-40 w-40 flex-col-reverse justify-start gap-1">
              {step.stack.map((frame, index) => (
                <div
                  key={frame}
                  className={`rounded-md border px-2 py-1 text-center font-mono text-xs whitespace-nowrap transition-colors ${
                    index === step.stack.length - 1 ? 'border-pink-400 bg-pink-100 text-pink-900' : 'border-amber-300 bg-white text-amber-900'
                  }`}
                  style={{ transitionDuration: duration }}
                >
                  {frame}
                </div>
              ))}
              {step.stack.length === 0 && <p className="text-center font-mono text-xs text-slate-400">empty</p>}
            </div>
          )}
        </div>
      </div>
    </Stage>
  )
}

// Array na memória: ler, push, inserir e remover no meio e inverter no lugar.
export function ArrayAnimation() {
  const steps = useMemo(() => arraySteps(), [])
  const player = usePlayer(steps, { slow: 2300, fast: 600 })
  return (
    <Stage title="What each array operation really moves" player={player} counter={player.step.count} counterLabel="slots touched">
      <div className="py-2">
        <ArrayView cells={player.step.cells} pointers={player.step.pointers} />
      </div>
    </Stage>
  )
}
