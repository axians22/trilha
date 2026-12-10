import { formatValue, runTrace } from '../dsa/trace.js'

// Sliding Window: funções puras do estudo. Os rastreios linha a linha, os passos
// de cada animação e os desafios do laboratório saem daqui; os componentes só
// desenham o resultado.

export { formatValue }

// ---------------------------------------------------------------------------
// Algoritmos (usados nos testes e para conferir os textos).

export function maxSum(nums, k) {
  let sum = 0
  for (let i = 0; i < k; i++) sum += nums[i]
  let best = sum
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k]
    best = Math.max(best, sum)
  }
  return best
}

export function longestUnique(s) {
  const inWindow = new Set()
  let left = 0
  let best = 0
  for (let right = 0; right < s.length; right++) {
    while (inWindow.has(s[right])) {
      inWindow.delete(s[left])
      left++
    }
    inWindow.add(s[right])
    best = Math.max(best, right - left + 1)
  }
  return best
}

export function maxProfit(prices) {
  let minPrice = Infinity
  let best = 0
  for (const price of prices) {
    if (price < minPrice) minPrice = price
    else best = Math.max(best, price - minPrice)
  }
  return best
}

// ---------------------------------------------------------------------------
// Rastreios (fábricas para poder usar o mesmo código com outras entradas no lab).

function maxSumTrace(nums, k) {
  return {
    input: `nums = ${formatValue(nums)}, k = ${k}`,
    params: ['nums', 'k'],
    code: [
      'function maxSum(nums: number[], k: number): number {',
      '  let sum = 0;',
      '  for (let i = 0; i < k; i++) sum += nums[i];',
      '  let best = sum;',
      '  for (let i = k; i < nums.length; i++) {',
      '    sum += nums[i] - nums[i - k];',
      '    best = Math.max(best, sum);',
      '  }',
      '  return best;',
      '}',
    ],
    run(t) {
      t(0, { nums, k }, `The function receives the list and the window size k = ${k}.`)
      let sum = 0
      t(1, { k, sum }, 'sum starts at 0.')
      for (let i = 0; i < k; i++) {
        const before = sum
        sum += nums[i]
        t(2, { k, i, sum }, `First window: add nums[${i}] = ${nums[i]}. sum goes from ${before} to ${sum}.`)
      }
      let best = sum
      t(3, { k, sum, best }, `The first window, positions 0 to ${k - 1}, sums to ${sum}. best = ${best}.`)
      for (let i = k; i < nums.length; i++) {
        t(4, { k, i, sum, best }, `i = ${i}: slide the window one step. It now covers positions ${i - k + 1} to ${i}.`)
        const before = sum
        sum += nums[i] - nums[i - k]
        t(
          5,
          { k, i, sum, best, 'nums[i]': nums[i], 'nums[i - k]': nums[i - k] },
          `${nums[i]} enters and ${nums[i - k]} leaves: sum = ${before} + ${nums[i]} - ${nums[i - k]} = ${sum}. Two operations, not ${k}.`,
        )
        const old = best
        best = Math.max(best, sum)
        t(6, { k, i, sum, best }, best > old ? `${sum} beats ${old}: best = ${best}.` : `${sum} does not beat ${best}: best stays ${best}.`)
      }
      t(8, { sum, best }, `Return ${best}, the largest sum of ${k} consecutive items.`)
    },
  }
}

function maxSumBruteTrace(nums, k) {
  return {
    input: `nums = ${formatValue(nums)}, k = ${k}`,
    params: ['nums', 'k'],
    code: [
      'function maxSumBrute(nums: number[], k: number): number {',
      '  let best = -Infinity;',
      '  for (let i = 0; i + k <= nums.length; i++) {',
      '    let sum = 0;',
      '    for (let j = i; j < i + k; j++) sum += nums[j];',
      '    best = Math.max(best, sum);',
      '  }',
      '  return best;',
      '}',
    ],
    run(t) {
      t(0, { nums, k }, `The function receives the list and the window size k = ${k}.`)
      let best = -Infinity
      let adds = 0
      let windows = 0
      t(1, { k, best }, 'best starts at -Infinity, so any sum beats it.')
      for (let i = 0; i + k <= nums.length; i++) {
        windows++
        t(2, { k, i, best, adds }, `Window ${windows}: positions ${i} to ${i + k - 1}.`)
        let sum = 0
        t(3, { k, i, sum, best, adds }, 'Start this window from zero: sum = 0.')
        for (let j = i; j < i + k; j++) {
          sum += nums[j]
          adds++
          t(4, { k, i, j, sum, best, adds }, `Add nums[${j}] = ${nums[j]}: sum = ${sum}. Additions so far: ${adds}.`)
        }
        const old = best
        best = Math.max(best, sum)
        t(5, { k, i, sum, best, adds }, best > old ? `${sum} is the best so far.` : `${sum} does not beat ${best}.`)
      }
      t(7, { best, adds }, `Return ${best}. It checked ${windows} windows with ${adds} additions in total.`)
    },
  }
}

function longestUniqueTrace(s) {
  return {
    input: `s = "${s}"`,
    params: ['s'],
    code: [
      'function longestUnique(s: string): number {',
      '  const inWindow = new Set<string>();',
      '  let left = 0;',
      '  let best = 0;',
      '  for (let right = 0; right < s.length; right++) {',
      '    while (inWindow.has(s[right])) {',
      '      inWindow.delete(s[left]);',
      '      left++;',
      '    }',
      '    inWindow.add(s[right]);',
      '    best = Math.max(best, right - left + 1);',
      '  }',
      '  return best;',
      '}',
    ],
    run(t) {
      t(0, { s }, `The function receives "${s}".`)
      const inWindow = new Set()
      t(1, { s, inWindow }, 'inWindow starts empty: the letters inside the current window.')
      let left = 0
      t(2, { s, inWindow, left }, 'left = 0: the window starts at the beginning.')
      let best = 0
      t(3, { s, inWindow, left, best }, 'best = 0: the longest window seen so far.')
      for (let right = 0; right < s.length; right++) {
        t(4, { inWindow, left, right, best, 's[right]': s[right] }, `right = ${right}: "${s[right]}" tries to enter the window.`)
        while (inWindow.has(s[right])) {
          t(5, { inWindow, left, right, best }, `"${s[right]}" is already in the window: shrink it from the left.`)
          const gone = s[left]
          inWindow.delete(gone)
          t(6, { inWindow, left, right, best }, `Remove "${gone}" (position ${left}) from the set.`)
          left++
          t(7, { inWindow, left, right, best }, `left moves to ${left}.`)
        }
        t(5, { inWindow, left, right, best }, `"${s[right]}" is not in the window: no shrinking needed.`)
        inWindow.add(s[right])
        t(9, { inWindow, left, right, best }, `Add "${s[right]}". The window is "${s.slice(left, right + 1)}".`)
        const length = right - left + 1
        const old = best
        best = Math.max(best, length)
        t(
          10,
          { inWindow, left, right, best },
          best > old ? `Length ${right} - ${left} + 1 = ${length}, a new best.` : `Length ${right} - ${left} + 1 = ${length}; best stays ${best}.`,
        )
      }
      t(12, { best }, `Return ${best}.`)
    },
  }
}

function maxProfitTrace(prices) {
  return {
    input: `prices = ${formatValue(prices)}`,
    params: ['prices'],
    code: [
      'function maxProfit(prices: number[]): number {',
      '  let minPrice = Infinity;',
      '  let best = 0;',
      '  for (const price of prices) {',
      '    if (price < minPrice) minPrice = price;',
      '    else best = Math.max(best, price - minPrice);',
      '  }',
      '  return best;',
      '}',
    ],
    run(t) {
      t(0, { prices }, `The function receives ${prices.length} daily prices.`)
      let minPrice = Infinity
      t(1, { prices, minPrice }, 'minPrice starts at Infinity, so the first price will replace it.')
      let best = 0
      t(2, { prices, minPrice, best }, 'best = 0: if prices only fall, the answer is to not trade at all.')
      for (const price of prices) {
        t(3, { price, minPrice, best }, `price = ${price}.`)
        if (price < minPrice) {
          const old = minPrice
          minPrice = price
          t(4, { price, minPrice, best }, `${price} < ${old}: the cheapest day so far. minPrice = ${price}.`)
        } else {
          const old = best
          best = Math.max(best, price - minPrice)
          t(
            5,
            { price, minPrice, best },
            best > old
              ? `Sell today: ${price} - ${minPrice} = ${price - minPrice}, a new best.`
              : `Sell today: ${price} - ${minPrice} = ${price - minPrice}, not better than ${best}.`,
          )
        }
      }
      t(7, { minPrice, best }, `Return ${best}.`)
    },
  }
}

export const FIXED_NUMS = [2, 1, 5, 1, 3, 2]
export const FIXED_K = 3
export const TEXT = 'pwwkew'
export const PRICES = [7, 1, 5, 3, 6, 4]

export const TRACES = {
  maxSum: maxSumTrace(FIXED_NUMS, FIXED_K),
  longestUnique: longestUniqueTrace(TEXT),
  maxProfit: maxProfitTrace(PRICES),
  maxSumBrute: maxSumBruteTrace(FIXED_NUMS, FIXED_K),
}

export const traceSteps = (trace) => runTrace(trace)

// ---------------------------------------------------------------------------
// Animações. Cada passo tem `text`, `label`, um contador e o estado do desenho.

// Capítulo 1: janela de tamanho fixo deslizando, com a soma atualizada.
export function fixedSteps(nums = FIXED_NUMS, k = FIXED_K) {
  let sum = 0
  for (let i = 0; i < k; i++) sum += nums[i]
  let best = sum
  let ops = k
  const steps = [
    {
      label: `k = ${k}`,
      count: 0,
      start: null,
      sum: null,
      best: null,
      text: `Find the largest sum of ${k} consecutive numbers. Picture a frame ${k} boxes wide laid over the list.`,
    },
    {
      label: `window 0 to ${k - 1}`,
      count: ops,
      start: 0,
      sum,
      best,
      text: `The first window: ${nums.slice(0, k).join(' + ')} = ${sum}. That costs ${k} additions, once. best = ${best}.`,
    },
  ]
  for (let i = k; i < nums.length; i++) {
    const before = sum
    sum += nums[i] - nums[i - k]
    ops += 2
    const old = best
    best = Math.max(best, sum)
    steps.push({
      label: `window ${i - k + 1} to ${i}`,
      count: ops,
      start: i - k + 1,
      sum,
      best,
      leaving: i - k,
      entering: i,
      text: `Slide one step: ${nums[i - k]} leaves, ${nums[i]} enters. ${before} - ${nums[i - k]} + ${nums[i]} = ${sum}.${
        best > old ? ` New best: ${best}.` : ` best stays ${best}.`
      }`,
    })
  }
  steps.push({
    ...steps.at(-1),
    leaving: null,
    entering: null,
    text: `The answer is ${best}. Every slide cost 2 operations, whatever k is: ${ops} operations in total for ${nums.length} numbers.`,
  })
  return steps
}

// Capítulo 2: janela variável que cresce pela direita e encolhe pela esquerda.
export function variableSteps(s = TEXT) {
  const inWindow = new Set()
  let left = 0
  let best = 0
  let bestRange = null
  const snap = (right, extra) => ({
    label: `left = ${left}, right = ${right}`,
    count: best,
    left,
    right,
    set: [...inWindow],
    bestRange,
    ...extra,
  })
  const steps = [
    {
      label: `"${s}"`,
      count: 0,
      left: 0,
      right: null,
      set: [],
      bestRange: null,
      text: 'Find the longest stretch with no repeated letter. The window grows on the right and shrinks on the left only when a repeat gets in.',
    },
  ]
  for (let right = 0; right < s.length; right++) {
    while (inWindow.has(s[right])) {
      steps.push(snap(right, { clash: true, text: `"${s[right]}" is already inside the window: the left edge must move until it is gone.` }))
      inWindow.delete(s[left])
      left++
      steps.push(snap(right, { clash: inWindow.has(s[right]), quick: true, text: `Drop "${s[left - 1]}" from the left: left = ${left}.` }))
    }
    inWindow.add(s[right])
    const length = right - left + 1
    const grew = length > best
    if (grew) {
      best = length
      bestRange = [left, right]
    }
    steps.push(
      snap(right, {
        text: `"${s[right]}" enters. Window "${s.slice(left, right + 1)}", length ${length}.${grew ? ` New best: ${best}.` : ` best stays ${best}.`}`,
      }),
    )
  }
  steps.push({
    ...steps.at(-1),
    done: true,
    text: `The longest window without repeats has length ${best} ("${s.slice(bestRange[0], bestRange[1] + 1)}"). right moved ${s.length} times and left at most ${s.length}: O(n).`,
  })
  return steps
}

// Capítulo 3: melhor dia para comprar e vender, guardando o menor preço até aqui.
export function stockSteps(prices = PRICES) {
  let minDay = null
  let best = 0
  let bestPair = null
  const steps = [
    {
      label: `${prices.length} days`,
      count: 0,
      day: null,
      minDay: null,
      bestPair: null,
      text: 'Buy on one day, sell on a later day. Walk the days once, remembering the cheapest day so far.',
    },
  ]
  prices.forEach((price, day) => {
    if (minDay === null || price < prices[minDay]) {
      minDay = day
      steps.push({
        label: `day ${day}`,
        count: best,
        day,
        minDay,
        bestPair,
        text: `Day ${day}: price ${price}, the cheapest so far. Best day to buy, if we sell later.`,
      })
    } else {
      const profit = price - prices[minDay]
      const grew = profit > best
      if (grew) {
        best = profit
        bestPair = [minDay, day]
      }
      steps.push({
        label: `day ${day}`,
        count: best,
        day,
        minDay,
        bestPair,
        text: `Day ${day}: selling at ${price} after buying at ${prices[minDay]} earns ${profit}.${grew ? ` New best profit: ${best}.` : ` Not better than ${best}.`}`,
      })
    }
  })
  steps.push({
    ...steps.at(-1),
    day: null,
    done: true,
    text: `Buy on day ${bestPair[0]} at ${prices[bestPair[0]]}, sell on day ${bestPair[1]} at ${prices[bestPair[1]]}: profit ${best}. One pass, two variables.`,
  })
  return steps
}

// Capítulo 4: quanto trabalho cada jeito faz em cada janela.
export function compareSteps(nums = FIXED_NUMS, k = FIXED_K) {
  let brute = 0
  let sliding = 0
  const steps = [
    {
      label: `n = ${nums.length}, k = ${k}`,
      count: 0,
      start: null,
      brute,
      sliding,
      text: `The same ${nums.length - k + 1} windows, computed two ways. Brute force re-adds every window from scratch; the sliding window reuses the last sum.`,
    },
  ]
  for (let start = 0; start + k <= nums.length; start++) {
    brute += k
    sliding += start === 0 ? k : 2
    steps.push({
      label: `window ${start + 1}`,
      count: start + 1,
      start,
      brute,
      sliding,
      text:
        start === 0
          ? `Window 1: both ways add the ${k} numbers. Brute force ${brute}, sliding ${sliding}.`
          : `Window ${start + 1}: brute force adds ${k} numbers again (total ${brute}); sliding does 1 subtraction and 1 addition (total ${sliding}).`,
    })
  }
  steps.push({
    ...steps.at(-1),
    text: 'For n = 1,000,000 and k = 1,000: brute force does about 1 billion additions, O(n·k); the sliding window about 2 million, O(n).',
  })
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório.

export const OPTIONS_BIG_O = ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)']

export const CHALLENGES = [
  {
    title: 'Best window of 2',
    trace: maxSumTrace([4, 2, 1, 7, 3], 2),
    question: 'What does maxSum([4, 2, 1, 7, 3], 2) return?',
    options: ['6', '8', '10', '11'],
    answer: '10',
    hint: 'The windows are 4 + 2, 2 + 1, 1 + 7 and 7 + 3.',
    explanation: 'The last window, 7 + 3, has the largest sum: 10.',
  },
  {
    title: 'Longest without repeats',
    trace: longestUniqueTrace('abba'),
    question: 'What does longestUnique("abba") return?',
    options: ['1', '2', '3', '4'],
    answer: '2',
    hint: 'When the second "b" arrives, how much of the window survives?',
    explanation: '"ab" has length 2; the second "b" forces the window down to "b", and then it grows to "ba", length 2 again.',
  },
  {
    title: 'Which edge moves?',
    trace: longestUniqueTrace('abca'),
    question: 'In longestUnique("abca"), when the second "a" arrives, which edge of the window moves first?',
    options: ['left', 'right', 'both', 'neither'],
    answer: 'left',
    hint: 'The new letter is already inside the window. What must happen before it can enter?',
    explanation: 'The left edge moves past the first "a"; only then can the right edge take the new "a".',
  },
  {
    title: 'Stock profit',
    trace: maxProfitTrace([9, 4, 6, 2, 5]),
    question: 'What does maxProfit([9, 4, 6, 2, 5]) return?',
    options: ['2', '3', '4', '7'],
    answer: '3',
    hint: 'The cheapest day changes from 4 to 2 on the way. Which sale is best?',
    explanation: 'Buying at 2 and selling at 5 earns 3, more than buying at 4 and selling at 6.',
  },
  {
    title: 'Count the windows',
    trace: maxSumBruteTrace([3, 1, 4, 1, 5, 9, 2, 6], 3),
    question: 'How many windows of size 3 does a list of 8 numbers have?',
    options: ['3', '5', '6', '8'],
    answer: '6',
    hint: 'Count the "Window" notes, or use n - k + 1.',
    explanation: 'n - k + 1 = 8 - 3 + 1 = 6 windows.',
  },
  {
    title: 'Cost of longestUnique',
    trace: longestUniqueTrace('abcab'),
    question: 'What is the time complexity of longestUnique, even with the inner while?',
    options: OPTIONS_BIG_O,
    answer: 'O(n)',
    hint: 'Count how many times each letter can enter and leave the window.',
    explanation: 'Each letter enters once and leaves at most once, so both pointers move at most n times in total.',
  },
]
