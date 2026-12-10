import { Children, useState } from 'react'

// Blocos visuais dos resumos. As cores imitam um caderno de estudo: cada caixa
// tem um tom, e cada tom tem sua versão para o modo escuro.

const TONES = {
  pink: {
    box: 'border-pink-200 bg-pink-50/70',
    head: 'bg-pink-100 text-pink-900',
  },
  blue: {
    box: 'border-sky-200 bg-sky-50/70',
    head: 'bg-sky-100 text-sky-900',
  },
  green: {
    box: 'border-emerald-200 bg-emerald-50/70',
    head: 'bg-emerald-100 text-emerald-900',
  },
  yellow: {
    box: 'border-amber-200 bg-amber-50/70',
    head: 'bg-amber-100 text-amber-900',
  },
  purple: {
    box: 'border-violet-200 bg-violet-50/70',
    head: 'bg-violet-100 text-violet-900',
  },
  orange: {
    box: 'border-orange-200 bg-orange-50/70',
    head: 'bg-orange-100 text-orange-900',
  },
}

// Fundo de cada camada, na ordem 7 → 1 do modelo OSI (reaproveitado no TCP/IP).
export const LAYER_COLORS = {
  pink: 'bg-pink-100',
  orange: 'bg-orange-100',
  yellow: 'bg-amber-100',
  green: 'bg-emerald-100',
  blue: 'bg-sky-100',
  purple: 'bg-violet-100',
  indigo: 'bg-indigo-100',
}

export function Box({ tone = 'blue', title, children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-xl border ${TONES[tone].box} ${className}`}>
      {title && <div className={`px-3 py-1.5 text-center text-sm font-semibold ${TONES[tone].head}`}>{title}</div>}
      <div className="p-3 text-sm">{children}</div>
    </div>
  )
}

export function Table({ tone = 'blue', title, columns, rows, className = '' }) {
  return (
    <div className={`overflow-x-auto rounded-xl border ${TONES[tone].box} ${className}`}>
      {title && <div className={`px-3 py-1.5 text-center text-sm font-semibold ${TONES[tone].head}`}>{title}</div>}
      <table className="w-full text-left text-sm">
        <thead>
          <tr className={TONES[tone].head}>
            {columns.map((column, index) => (
              <th key={index} className="px-3 py-1.5 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-black/5">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className={`px-3 py-1.5 ${cellIndex === 0 ? 'font-medium' : ''}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Uma página do caderno. `page` é o número que aparece no canto da imagem original;
// `action` é um botão extra no cabeçalho (o "Lab" do tópico).
export function Section({ id, page, title, action, children }) {
  return (
    <section id={id} className="panel scroll-mt-20 space-y-6">
      {/* O cabeçalho do assunto gruda logo abaixo da barra do site (67px) enquanto a seção rola. */}
      <header className="sticky top-[57px] z-[5] -mx-5 -mt-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 rounded-t-xl border-b border-slate-200 bg-white px-5 pt-5 pb-3 print:static">
        <h2 className="min-w-0 text-xl font-bold">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {page && (
            <span className="rounded-md border border-pink-300 px-2 py-0.5 text-xs font-medium text-pink-700">
              Page {page}
            </span>
          )}
        </div>
      </header>
      {children}
    </section>
  )
}

// Pergunta e resposta. A `figure` vai embaixo, com a largura toda; com `side`
// (para figuras pequenas) vai ao lado no desktop. `core` marca as perguntas
// principais do resumo.
export function QA({ n, q, figure, side = false, core = false, children }) {
  return (
    // Os atributos `data-*` marcam pergunta e resposta para os pontos-chave dos slides (keyPoints.js).
    <div
      data-qa
      data-core={core || undefined}
      className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${figure && side ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center' : ''}`}
    >
      {/* minmax(0, …) e min-w-0: tabelas e terminais rolam por dentro em vez de alargar a página no celular. */}
      <div className="min-w-0">
        <h3 className="font-semibold text-pink-700">
          <span className="mr-2 text-slate-400">Q{n}.</span>
          <span data-question>{q}</span>
        </h3>
        <div data-answer className="mt-1.5 space-y-2 text-slate-700 break-words">
          {children}
        </div>
      </div>
      {figure && <div className="min-w-0">{figure}</div>}
    </div>
  )
}

export function Bullets({ items, check = false }) {
  return (
    <ul className="space-y-1">
      {items.map((item, index) => (
        <li key={index} className="flex gap-2">
          <span className={check ? 'text-emerald-600' : 'text-slate-400'}>
            {check ? '✓' : '•'}
          </span>
          <span data-item className="min-w-0">
            {item}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Numbered({ items }) {
  return (
    <ol className="space-y-1">
      {items.map((item, index) => (
        <li key={index} className="flex gap-2">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-sky-500 text-xs font-semibold text-sky-700">
            {index + 1}
          </span>
          <span data-item className="min-w-0">
            {item}
          </span>
        </li>
      ))}
    </ol>
  )
}

// Itens curtos lado a lado, como os "(i) … (ii) …" das respostas.
export function Chips({ items }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-900"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export function Terminal({ children }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">
      {children}
    </pre>
  )
}

export function Quote({ children }) {
  return (
    <blockquote className="rounded-xl border border-pink-200 bg-pink-50/70 p-4 text-center italic text-pink-900">
      “{children}”
    </blockquote>
  )
}

// Um dispositivo com legenda, para montar os diagramas.
export function Node({ icon: Icon, label, sub, className = 'size-12' }) {
  return (
    <div className="flex shrink-0 flex-col items-center text-center">
      <Icon className={className} />
      {label && <span className="mt-1 text-xs font-medium">{label}</span>}
      {sub && <span className="font-mono text-[10px] leading-tight text-slate-500">{sub}</span>}
    </div>
  )
}

const WIRE_COLORS = {
  green: ['bg-emerald-500', 'border-emerald-500'],
  red: ['bg-red-500', 'border-red-500'],
  blue: ['bg-sky-500', 'border-sky-500'],
  slate: ['bg-slate-400', 'border-slate-400'],
}

// Ligação entre dois nós; com `arrow` vira seta (para a esquerda com `reverse`).
export function Wire({ label, arrow = false, reverse = false, tone = 'green', className = '' }) {
  const [line, border] = WIRE_COLORS[tone]
  return (
    <div className={`flex min-w-8 flex-1 flex-col items-center justify-center self-stretch ${className}`}>
      {label && <span className="mb-1 text-center text-[10px] leading-tight text-slate-500">{label}</span>}
      <div className={`relative h-0.5 w-full ${line}`}>
        {arrow && (
          <span
            className={`absolute -top-[3px] size-2 border-t-2 ${border} ${reverse ? '-left-0.5 -rotate-45 border-l-2' : '-right-0.5 rotate-45 border-r-2'}`}
          />
        )}
      </div>
    </div>
  )
}

export function Diagram({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-slate-50 p-3 ${className}`}
    >
      {children}
    </div>
  )
}

// Um nó em cima ligado a cada um dos filhos embaixo (switch e seus PCs, por exemplo).
export function FanOut({ top, children, lineClass = 'stroke-emerald-500' }) {
  const items = Children.toArray(children)
  return (
    <div className="flex flex-col items-center">
      {top}
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="h-6 w-full" aria-hidden="true">
        {items.map((_, index) => (
          <line
            key={index}
            x1="50"
            y1="0"
            x2={((index + 0.5) / items.length) * 100}
            y2="20"
            className={lineClass}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="grid w-full" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item, index) => (
          <div key={index} className="flex justify-center">
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}

// Sete itens em volta de um centro, em uma grade 3×3, ligados a ele por linhas.
// Cada item é [Ícone, legenda, largo?]; o primeiro vai no canto superior esquerdo.
const HUB_CELLS = [
  ['col-start-1 row-start-1', 17, 17],
  ['col-start-3 row-start-1', 83, 17],
  ['col-start-1 row-start-2', 17, 50],
  ['col-start-3 row-start-2', 83, 50],
  ['col-start-1 row-start-3', 17, 83],
  ['col-start-2 row-start-3', 50, 83],
  ['col-start-3 row-start-3', 83, 83],
]

export function Hub({ items, children }) {
  return (
    <div className="relative mx-auto grid max-w-sm grid-cols-3 grid-rows-3 gap-y-2">
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {HUB_CELLS.slice(0, items.length).map(([cell, x, y]) => (
          <line
            key={cell}
            x1="50"
            y1="50"
            x2={x}
            y2={y}
            className="stroke-sky-500"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {items.map(([Icon, label, wide], index) => (
        <div key={label} className={`relative flex flex-col items-center ${HUB_CELLS[index][0]}`}>
          <span className="rounded-lg bg-white p-1">
            <Icon className={wide ? 'h-10 w-16' : 'size-12'} />
          </span>
          <span className="text-xs font-medium">{label}</span>
        </div>
      ))}
      <div className="relative col-start-2 row-start-2 flex items-center justify-center">
        <div className="flex flex-col items-center rounded-xl bg-white px-2 py-1">{children}</div>
      </div>
    </div>
  )
}

// Lista de tópicos da capa; cada um leva à sua seção (sem âncora: fora do resumo).
export function TopicList({ topics }) {
  return (
    <Box tone="yellow" title="Key Topics Covered">
      <ul className="space-y-1">
        {topics.map(([topic, anchor]) => (
          <li key={topic} className="flex gap-2">
            <span className="text-emerald-600">✓</span>
            {anchor ? (
              <a href={`#${anchor}`} className="hover:underline">
                {topic}
              </a>
            ) : (
              <span>
                {topic} <span className="text-xs text-slate-400">(not in these notes)</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </Box>
  )
}

// Uma linha decomposta em partes coloridas, cada uma com a legenda embaixo
// (permissões do `ls -l`, campos do /etc/passwd…).
const PART_COLORS = {
  pink: 'bg-pink-100',
  orange: 'bg-orange-100',
  yellow: 'bg-amber-100',
  green: 'bg-emerald-100',
  blue: 'bg-sky-100',
  purple: 'bg-violet-100',
  slate: 'bg-slate-100',
}

export function Breakdown({ parts, separator = '' }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-1 gap-y-3">
      {parts.map(([text, label, color], index) => (
        <div key={index} className="flex items-start">
          {index > 0 && separator && <span className="px-0.5 pt-1 font-mono text-slate-400">{separator}</span>}
          {/* Largura mínima para a legenda não invadir a parte vizinha quando o texto é curto. */}
          <div className="flex min-w-24 flex-col items-center">
            <span className={`rounded px-1.5 py-1 font-mono text-sm font-semibold ${PART_COLORS[color]}`}>{text}</span>
            <span className="mt-1 max-w-24 text-center text-[10px] leading-tight text-slate-600">
              {label}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

// Comandos com a explicação ao lado, como uma cola de terminal.
export function Commands({ items }) {
  return (
    <dl className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 text-sm">
      {items.map(([command, text]) => (
        <div key={command} className="grid gap-x-4 gap-y-0.5 px-3 py-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <dt>
            <code className="font-mono text-[13px] font-semibold text-emerald-700">
              {command}
            </code>
          </dt>
          <dd className="text-slate-700">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

// Perguntas para responder e conferir ("Check"), como nos exercícios de sala.
// A resposta é comparada sem diferenciar maiúsculas, espaços e "-" ou "/".
const normalize = (value) => value.toLowerCase().replace(/\s+/g, '').replace(/-/g, '/')

function QuizItem({ question, answers, hint }) {
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const correct = result === 'right'

  function check(event) {
    event.preventDefault()
    setResult(answers.some((answer) => normalize(answer) === normalize(value)) ? 'right' : 'wrong')
  }

  return (
    <li className="space-y-1.5">
      <p className="font-medium">{question}</p>
      <form className="flex flex-wrap items-center gap-2" onSubmit={check}>
        <input
          className={`field w-56 font-mono ${correct ? 'border-emerald-500' : result === 'wrong' ? 'border-red-400' : ''}`}
          placeholder={hint ?? 'Your answer'}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setResult(null)
          }}
          aria-label={question}
        />
        <button className="btn btn-primary py-1.5" disabled={!value.trim()}>
          Check
        </button>
        {correct && <span className="text-sm font-medium text-emerald-700">✓ Correct!</span>}
        {result === 'wrong' && (
          <span className="text-sm text-red-600">
            ✗ Not quite.{' '}
            {revealed ? (
              <span className="text-slate-600">
                Answer: <code className="font-mono font-semibold">{answers[0]}</code>
              </span>
            ) : (
              <button type="button" className="cursor-pointer underline" onClick={() => setRevealed(true)}>
                Show answer
              </button>
            )}
          </span>
        )}
      </form>
    </li>
  )
}

export function Quiz({ items, title = 'Answer the questions below' }) {
  return (
    <Box tone="purple" title={title}>
      <ol className="space-y-4">
        {items.map((item) => (
          <QuizItem key={item.question} {...item} />
        ))}
      </ol>
    </Box>
  )
}
