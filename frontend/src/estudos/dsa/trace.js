// Motor do rastreio linha a linha, comum a todos os estudos de DSA. Cada código
// de exemplo é { input, params, code, run }: `run(t)` refaz a execução de verdade
// chamando t(linha, variáveis, explicação) a cada linha que roda.

export function formatValue(value) {
  if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`
  if (value === null) return 'null'
  if (typeof value === 'string') return `"${value}"`
  if (value instanceof Map) return `{${[...value].map(([k, v]) => `${formatValue(k)}: ${formatValue(v)}`).join(', ')}}`
  if (value instanceof Set) return `{${[...value].map(formatValue).join(', ')}}`
  if (typeof value === 'object') return `{${Object.entries(value).map(([k, v]) => `${k}: ${formatValue(v)}`).join(', ')}}`
  return String(value)
}

// Executa um rastreio e guarda, para cada linha, uma cópia dos valores naquele momento.
// `items`: os itens de cada lista já como texto, para desenhar a lista em casinhas.
export function record(run) {
  const steps = []
  run((line, vars, note) => {
    const shown = {}
    const items = {}
    for (const [name, value] of Object.entries(vars)) {
      if (value === undefined) continue
      shown[name] = formatValue(value)
      if (Array.isArray(value)) items[name] = value.map(formatValue)
    }
    steps.push({ line, vars: shown, items, note })
  })
  return steps
}

// Passos do rastreio, com um passo inicial "parado" que só mostra a entrada.
export function runTrace(trace) {
  return [
    { line: null, vars: {}, items: {}, note: `Input: ${trace.input}. Press Run to execute the code one line at a time.` },
    ...record(trace.run),
  ]
}
