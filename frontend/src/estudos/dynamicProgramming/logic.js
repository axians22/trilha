import { formatValue, runTrace } from '../dsa/trace.js'

// Programação dinâmica: funções puras do estudo. A árvore de chamadas (sem e com
// memo), as tabelas preenchidas célula a célula, o rastreio linha a linha e os
// desafios do laboratório saem daqui; os componentes só desenham.

export { formatValue }

// Posição de cada nó da árvore: folhas lado a lado na ordem em que nasceram e
// cada pai no meio dos filhos (coordenadas do viewBox).
export function layoutTree(nodes, { width = 600, levelGap = 54, top = 18, margin = 36 } = {}) {
  const children = nodes.map(() => [])
  for (const node of nodes) if (node.parent !== null) children[node.parent].push(node.id)
  const slot = []
  let leaves = 0
  const place = (id) => {
    if (children[id].length === 0) {
      slot[id] = leaves++
      return
    }
    children[id].forEach(place)
    slot[id] = (slot[children[id][0]] + slot[children[id].at(-1)]) / 2
  }
  place(0)
  const span = Math.max(leaves - 1, 1)
  const depth = Math.max(...nodes.map((node) => node.depth))
  return {
    width,
    height: top * 2 + depth * levelGap,
    points: nodes.map((node) => ({
      x: leaves === 1 ? width / 2 : margin + (slot[node.id] / span) * (width - 2 * margin),
      y: top + node.depth * levelGap,
    })),
  }
}

// Árvore de chamadas de fib(n), rodando de verdade. Sem memo, as chamadas
// repetidas (um n que já apareceu antes) ficam marcadas; com memo, a chamada que
// acha a resposta guardada vira `hit` e não abre filhos.
export function fibTree(n = 5, { memo = false } = {}) {
  const nodes = []
  const steps = []
  const values = {}
  const seen = new Set()
  const saved = new Map()
  let calls = 0
  let repeats = 0

  const snap = (current, text, extra = {}) =>
    steps.push({ shown: nodes.length, current, values: { ...values }, memo: [...saved], calls, repeats, text, ...extra })

  function call(k, parent, depth) {
    const id = nodes.length
    const repeat = seen.has(k)
    seen.add(k)
    calls++
    if (repeat && !memo) repeats++
    nodes.push({ id, parent, depth, n: k, label: `f(${k})`, repeat: repeat && !memo, hit: false })
    if (k <= 1) {
      values[id] = k
      snap(id, `f(${k}) is a base case: return ${k} right away.${repeat && !memo ? ` (f(${k}) was already called before.)` : ''}`, { quick: true })
      return k
    }
    if (memo && saved.has(k)) {
      nodes[id].hit = true
      values[id] = saved.get(k)
      snap(id, `f(${k}) is already in the memo: return ${saved.get(k)} at once. No new calls below it.`)
      return saved.get(k)
    }
    snap(
      id,
      repeat && !memo
        ? `f(${k}) again! It was already solved in another branch, but without memory the whole subtree is computed again.`
        : `Call f(${k}). It needs f(${k - 1}) and f(${k - 2}) first.`,
    )
    const a = call(k - 1, id, depth + 1)
    const b = call(k - 2, id, depth + 1)
    values[id] = a + b
    if (memo) saved.set(k, a + b)
    snap(id, `f(${k}) = ${a} + ${b} = ${a + b}.${memo ? ` Save f(${k}) = ${a + b} in the memo.` : ''}`, { quick: !memo })
    return a + b
  }

  const result = call(n, null, 0)
  snap(
    null,
    memo
      ? `f(${n}) = ${result} with ${calls} calls instead of 15. Each f(k) is computed once: O(n) time.`
      : `f(${n}) = ${result}, but it took ${calls} calls, and ${repeats} of them repeated work already done. The calls nearly double with every extra n: O(2ⁿ).`,
  )
  return { nodes, steps, layout: layoutTree(nodes) }
}

// A mesma conta de baixo para cima: dp[0..n] preenchido da esquerda para a direita.
export function fibTableSteps(n = 5) {
  const dp = [0, 1]
  const cells = (current, used = []) =>
    Array.from({ length: n + 1 }, (_, i) => ({
      value: dp[i] ?? '?',
      tone: i === current ? 'active' : used.includes(i) ? 'window' : dp[i] === undefined ? 'dim' : 'done',
    }))
  const steps = [
    {
      cells: cells(-1),
      pointers: [],
      formula: 'dp[0] = 0, dp[1] = 1',
      text: 'Bottom-up: no recursion at all. Start from the base cases dp[0] = 0 and dp[1] = 1 in a table.',
    },
  ]
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2]
    steps.push({
      cells: cells(i, [i - 1, i - 2]),
      pointers: [
        { at: i - 2, label: 'i-2', tone: 'violet' },
        { at: i - 1, label: 'i-1', tone: 'violet' },
        { at: i, label: 'i', tone: 'pink' },
      ],
      formula: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}`,
      text: `dp[${i}] only needs the two cells to its left, which are already filled.`,
    })
  }
  steps.push({
    cells: cells(n),
    pointers: [{ at: n, label: 'answer', tone: 'emerald' }],
    formula: `fib(${n}) = dp[${n}] = ${dp[n]}`,
    text: `${n - 1} additions, one per cell, and no repeated work: O(n) time. The table holds each subproblem exactly once.`,
  })
  return steps
}

// Escada: dp[i] = jeitos de chegar ao degrau i com passos de 1 ou 2.
export function stairsSteps(n = 5) {
  const dp = [1, 1]
  const cells = (current, used = []) =>
    Array.from({ length: n + 1 }, (_, i) => ({
      value: dp[i] ?? '?',
      tone: i === current ? 'active' : used.includes(i) ? 'window' : dp[i] === undefined ? 'dim' : 'done',
    }))
  const steps = [
    {
      cells: Array.from({ length: n + 1 }, () => ({ value: '?', tone: 'dim' })),
      pointers: [],
      climber: 0,
      formula: `ways to reach step ${n}?`,
      text: `A staircase of ${n} steps. You climb 1 or 2 steps at a time. dp[i] will hold the number of ways to stand on step i.`,
    },
    {
      cells: cells(-1),
      pointers: [],
      climber: 0,
      formula: 'dp[0] = 1, dp[1] = 1',
      text: 'Base cases: there is 1 way to be on the ground (do nothing) and 1 way to reach step 1 (one small step).',
    },
  ]
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2]
    steps.push({
      cells: cells(i, [i - 1, i - 2]),
      pointers: [
        { at: i - 2, label: '+2', tone: 'violet' },
        { at: i - 1, label: '+1', tone: 'violet' },
      ],
      climber: i,
      formula: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}`,
      text: `The last move onto step ${i} came either from step ${i - 1} (a 1-step) or from step ${i - 2} (a 2-step). Add the ways to reach each one.`,
    })
  }
  steps.push({
    cells: cells(n),
    pointers: [{ at: n, label: 'answer', tone: 'emerald' }],
    climber: n,
    formula: `climbStairs(${n}) = ${dp[n]}`,
    text: `${dp[n]} ways to climb ${n} steps. It is the Fibonacci sequence again: same recurrence, different base cases.`,
  })
  return steps
}

// Mochila 0/1: dp[i][c] = melhor valor usando os i primeiros itens com capacidade c.
export const KNAPSACK = {
  names: ['A', 'B', 'C'],
  weights: [1, 2, 3],
  values: [6, 10, 12],
  cap: 5,
}

export function knapsackSteps({ names, weights, values, cap } = KNAPSACK) {
  const n = weights.length
  const dp = Array.from({ length: n + 1 }, () => Array.from({ length: cap + 1 }, () => null))
  for (let c = 0; c <= cap; c++) dp[0][c] = 0
  for (let i = 0; i <= n; i++) dp[i][0] = 0
  const grid = (marks = {}) =>
    dp.map((row, i) =>
      row.map((value, c) => ({ value: value ?? '', tone: marks[`${i},${c}`] ?? (value === null ? 'dim' : i === 0 || c === 0 ? 'base' : 'done') })),
    )
  const steps = [
    {
      grid: grid(),
      formula: 'row 0 and column 0 are 0',
      text: `Items ${names.map((name, i) => `${name} (weight ${weights[i]}, value ${values[i]})`).join(', ')}. Capacity ${cap}. Each item is taken whole or not at all. Row 0 (no items) and capacity 0 are worth 0.`,
    },
  ]
  for (let i = 1; i <= n; i++) {
    const w = weights[i - 1]
    const v = values[i - 1]
    for (let c = 1; c <= cap; c++) {
      const skip = dp[i - 1][c]
      const fits = w <= c
      const take = fits ? dp[i - 1][c - w] + v : null
      dp[i][c] = fits ? Math.max(skip, take) : skip
      const marks = { [`${i},${c}`]: 'active', [`${i - 1},${c}`]: 'window' }
      if (fits) marks[`${i - 1},${c - w}`] = 'warn'
      steps.push({
        grid: grid(marks),
        quick: c > 1 && c < cap,
        formula: fits
          ? `dp[${i}][${c}] = max(${skip}, ${dp[i - 1][c - w]} + ${v}) = ${dp[i][c]}`
          : `dp[${i}][${c}] = ${skip} (${names[i - 1]} does not fit)`,
        text: fits
          ? `Item ${names[i - 1]}, capacity ${c}. Skip it: keep ${skip} (cell above). Take it: ${v} + the best for the ${c - w} capacity left (${dp[i - 1][c - w]}) = ${take}. Keep the bigger: ${dp[i][c]}.`
          : `Item ${names[i - 1]} weighs ${w}, more than capacity ${c}. It cannot be taken, so copy the cell above: ${skip}.`,
      })
    }
  }
  // Volta pela tabela para descobrir quais itens foram levados.
  const taken = []
  const marks = {}
  for (let i = n, c = cap; i > 0; i--) {
    marks[`${i},${c}`] = 'path'
    if (dp[i][c] !== dp[i - 1][c]) {
      taken.unshift(names[i - 1])
      c -= weights[i - 1]
    }
  }
  steps.push({
    grid: grid(marks),
    formula: `best = dp[${n}][${cap}] = ${dp[n][cap]}`,
    text: `The answer is the bottom-right cell: ${dp[n][cap]}. Walking back up the table (where the value changed, the item was taken) gives the items: ${taken.join(' and ')}.`,
  })
  return { steps, best: dp[n][cap], taken, rowHeads: ['none', ...names.map((name, i) => `${name}: ${weights[i]}kg $${values[i]}`)], cap }
}

// Menor soma de caminho na grade (LeetCode 64), andando só para a direita ou para baixo.
export const GRID = [
  [1, 3, 1],
  [1, 5, 1],
  [4, 2, 1],
]

export function gridSteps(grid = GRID) {
  const rows = grid.length
  const cols = grid[0].length
  const dp = grid.map((row) => row.map(() => null))
  const view = (marks = {}) => dp.map((row, r) => row.map((value, c) => ({ value: value ?? '', tone: marks[`${r},${c}`] ?? (value === null ? 'dim' : 'done') })))
  const costs = (marks = {}) => grid.map((row, r) => row.map((value, c) => ({ value, tone: marks[`${r},${c}`] ?? 'plain' })))
  const steps = [
    {
      dp: view(),
      cost: costs(),
      formula: 'move only right or down',
      text: 'Go from the top-left to the bottom-right corner, moving only right or down. Each cell costs its number. Find the cheapest total.',
    },
  ]
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const here = grid[r][c]
      const marks = { [`${r},${c}`]: 'active' }
      let formula
      let text
      if (r === 0 && c === 0) {
        dp[r][c] = here
        formula = `dp[0][0] = ${here}`
        text = `The start: the cheapest way to stand here is its own cost, ${here}.`
      } else if (r === 0) {
        dp[r][c] = dp[r][c - 1] + here
        marks[`${r},${c - 1}`] = 'window'
        formula = `dp[0][${c}] = ${dp[r][c - 1]} + ${here} = ${dp[r][c]}`
        text = 'Top row: the only way in is from the left.'
      } else if (c === 0) {
        dp[r][c] = dp[r - 1][c] + here
        marks[`${r - 1},${c}`] = 'window'
        formula = `dp[${r}][0] = ${dp[r - 1][c]} + ${here} = ${dp[r][c]}`
        text = 'Left column: the only way in is from above.'
      } else {
        const up = dp[r - 1][c]
        const left = dp[r][c - 1]
        dp[r][c] = Math.min(up, left) + here
        marks[`${r - 1},${c}`] = 'window'
        marks[`${r},${c - 1}`] = 'window'
        formula = `dp[${r}][${c}] = min(${up}, ${left}) + ${here} = ${dp[r][c]}`
        text = `Come from above (${up}) or from the left (${left}): take the cheaper, ${Math.min(up, left)}, and add this cell's ${here}.`
      }
      steps.push({ dp: view(marks), cost: costs({ [`${r},${c}`]: 'active' }), formula, text, quick: false })
    }
  }
  // Refaz o caminho de trás para a frente: de cada célula, veio da vizinha mais barata.
  const path = [[rows - 1, cols - 1]]
  for (let r = rows - 1, c = cols - 1; r > 0 || c > 0; ) {
    if (r === 0) c--
    else if (c === 0) r--
    else if (dp[r - 1][c] <= dp[r][c - 1]) r--
    else c--
    path.unshift([r, c])
  }
  const marks = Object.fromEntries(path.map(([r, c]) => [`${r},${c}`, 'path']))
  steps.push({
    dp: view(marks),
    cost: costs(marks),
    formula: `best = dp[${rows - 1}][${cols - 1}] = ${dp[rows - 1][cols - 1]}`,
    text: `The cheapest total is ${dp[rows - 1][cols - 1]}. Walking back through the smaller neighbor gives the route: ${path.map(([r, c]) => grid[r][c]).join(' → ')}.`,
  })
  return { steps, best: dp[rows - 1][cols - 1], path }
}

// Ladrão de casas: o exemplo da receita (estado, recorrência, base, ordem).
export const HOUSES = [2, 7, 9, 3, 1]

export function robSteps(houses = HOUSES) {
  const dp = []
  const cells = (current, used = []) =>
    houses.map((_, i) => ({ value: dp[i] ?? '?', tone: i === current ? 'active' : used.includes(i) ? 'window' : dp[i] === undefined ? 'dim' : 'done' }))
  const street = (current, takeFrom = null) =>
    houses.map((value, i) => ({ value: `$${value}`, tone: i === current ? 'warn' : i === takeFrom ? 'window' : 'plain' }))
  const steps = [
    {
      houses: street(-1),
      cells: cells(-1),
      formula: 'dp[i] = best total using houses 0..i',
      text: 'A street of houses with money inside. Robbing two neighbors sets off the alarm. State: dp[i] is the most money from houses 0 to i.',
    },
  ]
  dp[0] = houses[0]
  steps.push({ houses: street(0), cells: cells(0), formula: `dp[0] = ${dp[0]}`, text: `Base case: with only house 0, take its $${houses[0]}.` })
  dp[1] = Math.max(houses[0], houses[1])
  steps.push({
    houses: street(1),
    cells: cells(1, [0]),
    formula: `dp[1] = max(${houses[0]}, ${houses[1]}) = ${dp[1]}`,
    text: 'Base case: with two houses you can rob only one of them. Take the richer one.',
  })
  for (let i = 2; i < houses.length; i++) {
    const skip = dp[i - 1]
    const take = dp[i - 2] + houses[i]
    dp[i] = Math.max(skip, take)
    steps.push({
      houses: street(i),
      cells: cells(i, [i - 1, i - 2]),
      formula: `dp[${i}] = max(${skip}, ${dp[i - 2]} + ${houses[i]}) = ${dp[i]}`,
      text: `House ${i}: skip it and keep dp[${i - 1}] = ${skip}, or rob it ($${houses[i]}) plus the best up to house ${i - 2} (${dp[i - 2]}) = ${take}. Keep ${dp[i]}.`,
    })
  }
  steps.push({
    houses: street(-1),
    cells: cells(houses.length - 1),
    formula: `rob = dp[${houses.length - 1}] = ${dp.at(-1)}`,
    text: `The answer is the last cell, ${dp.at(-1)} (houses with $2, $9 and $1). Each cell was filled once: O(n) time.`,
  })
  return steps
}

// Cada código de exemplo: as linhas, a entrada usada, os parâmetros da função e
// `run`, que refaz a execução de verdade chamando t(linha, variáveis, explicação).
export const TRACES = {
  naiveFib: {
    input: 'fib(4)',
    params: ['n'],
    code: [
      'let calls = 0;',
      'function fib(n: number): number {',
      '  calls++;',
      '  if (n <= 1) return n;',
      '  return fib(n - 1) + fib(n - 2);',
      '}',
    ],
    run(t) {
      let calls = 0
      const seen = new Set()
      function fib(n, depth) {
        calls++
        const again = seen.has(n)
        seen.add(n)
        t(2, { n, calls, depth }, `fib(${n}) starts. That is call number ${calls}.${again ? ` fib(${n}) was already called before: repeated work.` : ''}`)
        t(3, { n, calls, depth }, n <= 1 ? `n <= 1: return ${n}.` : `n = ${n} is not a base case.`)
        if (n <= 1) return n
        t(4, { n, calls, depth }, `Call fib(${n - 1}), then fib(${n - 2}).`)
        const a = fib(n - 1, depth + 1)
        const b = fib(n - 2, depth + 1)
        t(4, { n, a, b, calls, depth }, `fib(${n}) = ${a} + ${b} = ${a + b}.`)
        return a + b
      }
      t(0, { calls }, 'calls counts how many times fib runs.')
      const result = fib(4, 0)
      t(4, { result, calls, depth: 0 }, `fib(4) = ${result}, after ${calls} calls. fib(2) ran twice and fib(1) three times.`)
    },
  },
  memoFib: {
    input: 'fib(5)',
    params: ['n'],
    code: [
      'const memo = new Map<number, number>();',
      'function fib(n: number): number {',
      '  if (n <= 1) return n;',
      '  if (memo.has(n)) return memo.get(n)!; // solved before',
      '  const value = fib(n - 1) + fib(n - 2);',
      '  memo.set(n, value); // save it',
      '  return value;',
      '}',
    ],
    run(t) {
      const memo = new Map()
      let calls = 0
      t(0, { memo }, 'memo starts empty. It will map n to the answer of fib(n).')
      function fib(n, depth) {
        calls++
        t(2, { n, depth }, n <= 1 ? `fib(${n}): base case, return ${n}.` : `fib(${n}): not a base case.`)
        if (n <= 1) return n
        const hit = memo.has(n)
        t(3, { n, memo, depth }, hit ? `fib(${n}) is in the memo: return ${memo.get(n)} without any new calls.` : `fib(${n}) is not in the memo yet.`)
        if (hit) return memo.get(n)
        t(4, { n, depth }, `Compute it: call fib(${n - 1}) and fib(${n - 2}).`)
        const value = fib(n - 1, depth + 1) + fib(n - 2, depth + 1)
        memo.set(n, value)
        t(5, { n, value, memo, depth }, `fib(${n}) = ${value}. Save it, so no one computes it again.`)
        return value
      }
      const result = fib(5, 0)
      t(6, { result, memo, depth: 0 }, `Return ${result}. Only ${calls} calls, against 15 without the memo.`)
    },
  },
  tableFib: {
    input: 'n = 5',
    params: ['n'],
    code: [
      'function fib(n: number): number {',
      '  const dp = [0, 1]; // base cases',
      '  for (let i = 2; i <= n; i++) {',
      '    dp[i] = dp[i - 1] + dp[i - 2];',
      '  }',
      '  return dp[n];',
      '}',
    ],
    run(t) {
      const n = 5
      const dp = [0, 1]
      t(0, { n }, 'The function receives n = 5.')
      t(1, { n, dp }, 'The table starts with the base cases: dp[0] = 0, dp[1] = 1.')
      for (let i = 2; i <= n; i++) {
        t(2, { n, i, dp }, `i = ${i}: fill the next cell.`)
        dp[i] = dp[i - 1] + dp[i - 2]
        t(3, { n, i, dp }, `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}. Both were already in the table.`)
      }
      t(5, { n, dp }, `Return dp[5] = ${dp[n]}. No recursion, one loop: O(n).`)
    },
  },
  climbStairs: {
    input: 'n = 5',
    params: ['n'],
    code: [
      'function climbStairs(n: number): number {',
      '  const dp = [1, 1]; // ground and step 1: one way each',
      '  for (let i = 2; i <= n; i++) {',
      '    dp[i] = dp[i - 1] + dp[i - 2]; // last move: 1 or 2',
      '  }',
      '  return dp[n];',
      '}',
    ],
    run(t) {
      const n = 5
      const dp = [1, 1]
      t(0, { n }, 'The function receives n = 5 steps.')
      t(1, { n, dp }, 'Base cases: 1 way to be on the ground, 1 way to reach step 1.')
      for (let i = 2; i <= n; i++) {
        t(2, { n, i, dp }, `i = ${i}: how many ways to reach step ${i}?`)
        dp[i] = dp[i - 1] + dp[i - 2]
        t(3, { n, i, dp }, `From step ${i - 1} (${dp[i - 1]} ways) or from step ${i - 2} (${dp[i - 2]} ways): dp[${i}] = ${dp[i]}.`)
      }
      t(5, { n, dp }, `Return dp[5] = ${dp[n]}.`)
    },
  },
  knapsack: {
    input: 'w = [1, 2, 3], v = [6, 10, 12], cap = 5',
    params: ['w', 'v', 'cap'],
    code: [
      'function knapsack(w: number[], v: number[], cap: number) {',
      '  const n = w.length;',
      '  const dp = Array.from({ length: n + 1 },',
      '    () => new Array(cap + 1).fill(0)); // row 0: no items',
      '  for (let i = 1; i <= n; i++) {',
      '    for (let c = 1; c <= cap; c++) {',
      '      const skip = dp[i - 1][c];',
      '      const take = w[i - 1] <= c',
      '        ? dp[i - 1][c - w[i - 1]] + v[i - 1] : -1;',
      '      dp[i][c] = Math.max(skip, take);',
      '    }',
      '  }',
      '  return dp[n][cap];',
      '}',
    ],
    run(t) {
      const { weights: w, values: v, cap } = KNAPSACK
      const n = w.length
      t(0, { w, v, cap }, 'Three items, weights w and values v, and a bag that holds 5.')
      t(1, { w, v, cap, n }, 'n = 3 items.')
      const dp = Array.from({ length: n + 1 }, () => Array.from({ length: cap + 1 }, () => 0))
      t(2, { n, cap, 'dp[0]': dp[0] }, 'Build a table of 4 rows (0 to 3 items) by 6 columns (capacity 0 to 5), all zeros.')
      for (let i = 1; i <= n; i++) {
        t(4, { i, 'w[i - 1]': w[i - 1], 'v[i - 1]': v[i - 1], 'dp[i - 1]': dp[i - 1] }, `Row ${i}: now item ${i} (weight ${w[i - 1]}, value ${v[i - 1]}) may be used.`)
        for (let c = 1; c <= cap; c++) {
          const skip = dp[i - 1][c]
          const take = w[i - 1] <= c ? dp[i - 1][c - w[i - 1]] + v[i - 1] : -1
          dp[i][c] = Math.max(skip, take)
          t(
            9,
            { i, c, skip, take, 'dp[i]': dp[i] },
            take < 0
              ? `c = ${c}: item ${i} does not fit, so dp[${i}][${c}] = skip = ${skip}.`
              : `c = ${c}: skip = ${skip}, take = ${dp[i - 1][c - w[i - 1]]} + ${v[i - 1]} = ${take}. dp[${i}][${c}] = ${dp[i][c]}.`,
          )
        }
      }
      t(12, { 'dp[n]': dp[n] }, `Return dp[3][5] = ${dp[n][cap]}.`)
    },
  },
  minPathSum: {
    input: 'grid = [[1, 3, 1], [1, 5, 1], [4, 2, 1]]',
    params: ['grid'],
    code: [
      'function minPathSum(grid: number[][]): number {',
      '  const rows = grid.length, cols = grid[0].length;',
      '  const dp = grid.map((row) => row.map(() => 0));',
      '  for (let r = 0; r < rows; r++) {',
      '    for (let c = 0; c < cols; c++) {',
      '      if (r === 0 && c === 0) dp[r][c] = grid[0][0];',
      '      else if (r === 0) dp[r][c] = dp[r][c - 1] + grid[r][c];',
      '      else if (c === 0) dp[r][c] = dp[r - 1][c] + grid[r][c];',
      '      else dp[r][c] = Math.min(dp[r - 1][c], dp[r][c - 1])',
      '        + grid[r][c];',
      '    }',
      '  }',
      '  return dp[rows - 1][cols - 1];',
      '}',
    ],
    run(t) {
      const grid = GRID
      const rows = grid.length
      const cols = grid[0].length
      t(0, { grid }, 'The function receives a 3 × 3 grid of costs.')
      t(1, { grid, rows, cols }, 'rows = 3, cols = 3.')
      const dp = grid.map((row) => row.map(() => 0))
      t(2, { rows, cols, dp }, 'dp has the same shape. dp[r][c] will be the cheapest total to reach (r, c).')
      for (let r = 0; r < rows; r++) {
        t(3, { r, dp }, `Row ${r}.`)
        for (let c = 0; c < cols; c++) {
          if (r === 0 && c === 0) {
            dp[r][c] = grid[0][0]
            t(5, { r, c, 'dp[r]': dp[r] }, `The start: dp[0][0] = ${dp[r][c]}.`)
          } else if (r === 0) {
            dp[r][c] = dp[r][c - 1] + grid[r][c]
            t(6, { r, c, 'dp[r]': dp[r] }, `Top row, only from the left: ${dp[r][c - 1]} + ${grid[r][c]} = ${dp[r][c]}.`)
          } else if (c === 0) {
            dp[r][c] = dp[r - 1][c] + grid[r][c]
            t(7, { r, c, 'dp[r]': dp[r] }, `Left column, only from above: ${dp[r - 1][c]} + ${grid[r][c]} = ${dp[r][c]}.`)
          } else {
            const up = dp[r - 1][c]
            const left = dp[r][c - 1]
            dp[r][c] = Math.min(up, left) + grid[r][c]
            t(8, { r, c, up, left, 'dp[r]': dp[r] }, `min(above ${up}, left ${left}) + ${grid[r][c]} = ${dp[r][c]}.`)
          }
        }
      }
      t(12, { dp }, `Return dp[2][2] = ${dp[rows - 1][cols - 1]}.`)
    },
  },
  rob: {
    input: 'houses = [2, 7, 9, 3, 1]',
    params: ['houses'],
    code: [
      'function rob(houses: number[]): number {',
      '  const dp = [houses[0], Math.max(houses[0], houses[1])];',
      '  for (let i = 2; i < houses.length; i++) {',
      '    const skip = dp[i - 1];             // leave house i',
      '    const take = dp[i - 2] + houses[i]; // rob house i',
      '    dp[i] = Math.max(skip, take);',
      '  }',
      '  return dp[houses.length - 1];',
      '}',
    ],
    run(t) {
      const houses = HOUSES
      const dp = [houses[0], Math.max(houses[0], houses[1])]
      t(0, { houses }, 'The function receives the money in each house.')
      t(1, { houses, dp }, `Base cases: dp[0] = ${dp[0]}, dp[1] = max(${houses[0]}, ${houses[1]}) = ${dp[1]}.`)
      for (let i = 2; i < houses.length; i++) {
        t(2, { i, dp }, `i = ${i}: house ${i} has $${houses[i]}.`)
        const skip = dp[i - 1]
        t(3, { i, skip, dp }, `Leave it: keep the best so far, ${skip}.`)
        const take = dp[i - 2] + houses[i]
        t(4, { i, skip, take, dp }, `Rob it: ${dp[i - 2]} (best two houses back) + ${houses[i]} = ${take}.`)
        dp[i] = Math.max(skip, take)
        t(5, { i, skip, take, dp }, `dp[${i}] = ${dp[i]}.`)
      }
      t(7, { dp }, `Return ${dp.at(-1)}.`)
    },
  },
  stairs3: {
    input: 'n = 4',
    params: ['n'],
    code: [
      'function ways(n: number): number {',
      '  const dp = [1, 1, 2]; // steps 0, 1 and 2',
      '  for (let i = 3; i <= n; i++) {',
      '    dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3];',
      '  }',
      '  return dp[n];',
      '}',
    ],
    run(t) {
      const n = 4
      const dp = [1, 1, 2]
      t(0, { n }, 'Now you may climb 1, 2 or 3 steps at a time. n = 4.')
      t(1, { n, dp }, 'Base cases for steps 0, 1 and 2.')
      for (let i = 3; i <= n; i++) {
        t(2, { n, i, dp }, `i = ${i}.`)
        dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3]
        t(3, { n, i, dp }, `The last move was 1, 2 or 3 steps: ${dp[i - 1]} + ${dp[i - 2]} + ${dp[i - 3]} = ${dp[i]}.`)
      }
      t(5, { n, dp }, `Return dp[4] = ${dp[n]}.`)
    },
  },
  uniquePaths: {
    input: 'rows = 3, cols = 3',
    params: ['rows', 'cols'],
    code: [
      'function uniquePaths(rows: number, cols: number): number {',
      '  const dp = Array.from({ length: rows },',
      '    () => new Array(cols).fill(1)); // edges: 1 way',
      '  for (let r = 1; r < rows; r++) {',
      '    for (let c = 1; c < cols; c++) {',
      '      dp[r][c] = dp[r - 1][c] + dp[r][c - 1]; // above + left',
      '    }',
      '  }',
      '  return dp[rows - 1][cols - 1];',
      '}',
    ],
    run(t) {
      const rows = 3
      const cols = 3
      t(0, { rows, cols }, 'Count the routes from the top-left to the bottom-right corner, moving only right or down.')
      const dp = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 1))
      t(1, { rows, cols, dp }, 'The first row and the first column can be reached in only 1 way: fill everything with 1.')
      for (let r = 1; r < rows; r++) {
        t(3, { r, dp }, `Row ${r}.`)
        for (let c = 1; c < cols; c++) {
          dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
          t(5, { r, c, 'dp[r]': dp[r] }, `dp[${r}][${c}] = ${dp[r - 1][c]} (above) + ${dp[r][c - 1]} (left) = ${dp[r][c]}.`)
        }
      }
      t(8, { dp }, `Return ${dp[rows - 1][cols - 1]}.`)
    },
  },
  memoCalls: {
    input: 'fib(4)',
    params: ['n'],
    code: [
      'const memo = new Map<number, number>();',
      'let calls = 0;',
      'function fib(n: number): number {',
      '  calls++;',
      '  if (n <= 1) return n;',
      '  if (memo.has(n)) return memo.get(n)!;',
      '  const value = fib(n - 1) + fib(n - 2);',
      '  memo.set(n, value);',
      '  return value;',
      '}',
    ],
    run(t) {
      const memo = new Map()
      let calls = 0
      t(1, { memo, calls }, 'Empty memo, no calls yet.')
      function fib(n, depth) {
        calls++
        t(3, { n, calls, depth }, `fib(${n}) is call number ${calls}.${n <= 1 ? ` Base case: return ${n}.` : ''}`)
        if (n <= 1) return n
        if (memo.has(n)) {
          t(5, { n, calls, memo, depth }, `fib(${n}) is in the memo: return ${memo.get(n)}.`)
          return memo.get(n)
        }
        const value = fib(n - 1, depth + 1) + fib(n - 2, depth + 1)
        memo.set(n, value)
        t(7, { n, value, calls, memo, depth }, `Save fib(${n}) = ${value}.`)
        return value
      }
      const result = fib(4, 0)
      t(8, { result, calls, depth: 0 }, `fib(4) = ${result} in ${calls} calls.`)
    },
  },
  knapSmall: {
    input: 'w = [2, 3], v = [3, 4], cap = 5',
    params: ['w', 'v', 'cap'],
    code: [
      'function knapsack(w: number[], v: number[], cap: number) {',
      '  const n = w.length;',
      '  const dp = Array.from({ length: n + 1 },',
      '    () => new Array(cap + 1).fill(0));',
      '  for (let i = 1; i <= n; i++) {',
      '    for (let c = 1; c <= cap; c++) {',
      '      const skip = dp[i - 1][c];',
      '      const take = w[i - 1] <= c',
      '        ? dp[i - 1][c - w[i - 1]] + v[i - 1] : -1;',
      '      dp[i][c] = Math.max(skip, take);',
      '    }',
      '  }',
      '  return dp[n][cap];',
      '}',
    ],
    run(t) {
      const w = [2, 3]
      const v = [3, 4]
      const cap = 5
      const n = w.length
      t(0, { w, v, cap }, 'Two items and a bag that holds 5.')
      const dp = Array.from({ length: n + 1 }, () => Array.from({ length: cap + 1 }, () => 0))
      t(2, { n, cap, 'dp[0]': dp[0] }, 'A table of 3 rows by 6 columns, all zeros.')
      for (let i = 1; i <= n; i++) {
        for (let c = 1; c <= cap; c++) {
          const skip = dp[i - 1][c]
          const take = w[i - 1] <= c ? dp[i - 1][c - w[i - 1]] + v[i - 1] : -1
          dp[i][c] = Math.max(skip, take)
          t(9, { i, c, skip, take, 'dp[i]': dp[i] }, `dp[${i}][${c}] = max(${skip}, ${take}) = ${dp[i][c]}.`)
        }
      }
      t(12, { 'dp[n]': dp[n] }, `Return dp[2][5] = ${dp[n][cap]}: both items fit together.`)
    },
  },
}

// Passos do rastreio de um dos códigos acima (pelo nome).
export const traceSteps = (key) => runTrace(TRACES[key])

// Laboratório: em cada desafio, rode o código e responda.
export const CHALLENGES = [
  {
    title: 'Climb 1, 2 or 3 steps',
    trace: TRACES.stairs3,
    question: 'ways(4) returns 7. What does ways(5) return?',
    options: ['11', '12', '13', '14'],
    answer: '13',
    hint: 'Extend the table by one cell: add the three cells before it.',
    explanation: 'dp[5] = dp[4] + dp[3] + dp[2] = 7 + 4 + 2 = 13.',
  },
  {
    title: 'Paths in a grid',
    trace: TRACES.uniquePaths,
    question: 'A 3 × 3 grid has 6 paths. How many does a 3 × 4 grid have?',
    options: ['8', '9', '10', '12'],
    answer: '10',
    hint: 'Add one column to the table: each new cell is above + left.',
    explanation: 'The last row becomes 1, 3, 6, 10: the new corner is 4 + 6 = 10.',
  },
  {
    title: 'Calls with a memo',
    trace: TRACES.memoCalls,
    question: 'With the memo, fib(4) makes 7 calls. How many calls does fib(6) make?',
    options: ['11', '13', '25', '64'],
    answer: '11',
    hint: 'Each new n adds one computed call and one memo hit.',
    explanation: 'With a memo, fib(n) makes 2n − 1 calls. Without it, fib(6) would make 25.',
  },
  {
    title: 'A smaller bag',
    trace: TRACES.knapSmall,
    question: 'Same items, but the capacity is 4. What is the best value?',
    options: ['3', '4', '7', '0'],
    answer: '4',
    hint: 'Look at dp[2][4] in the last row.',
    explanation: 'Both items together weigh 5, so only one fits. The better one is worth 4.',
  },
  {
    title: 'Cost of the knapsack table',
    trace: TRACES.knapSmall,
    question: 'For n items and capacity W, what is the time complexity?',
    options: ['O(n + W)', 'O(n · W)', 'O(2ⁿ)', 'O(W²)'],
    answer: 'O(n · W)',
    hint: 'How many cells does the table have, and how much work is each one?',
    explanation: 'The table has (n + 1) × (W + 1) cells and each one is O(1) work.',
  },
]
