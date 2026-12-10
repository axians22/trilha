import { formatValue, runTrace } from '../dsa/trace.js'

// Binary Search: funções puras do estudo. Os rastreios linha a linha, os passos
// de cada animação e os desafios do laboratório saem daqui.

export { formatValue }

export const formatNumber = (value) => value.toLocaleString('en-US')

// Busca clássica (LeetCode 704), com o meio simples ou o meio "seguro".
function searchCode({ safe, buggy }) {
  return [
    'function search(nums: number[], target: number): number {',
    '  let left = 0;',
    '  let right = nums.length - 1;',
    buggy ? '  while (left < right) { // bug: should be <=' : '  while (left <= right) {',
    safe ? '    const mid = left + Math.floor((right - left) / 2);' : '    const mid = Math.floor((left + right) / 2);',
    '    if (nums[mid] === target) return mid;',
    '    if (nums[mid] < target) left = mid + 1;',
    '    else right = mid - 1;',
    '  }',
    '  return -1;',
    '}',
  ]
}

export function searchTrace(nums, target, { safe = false, buggy = false } = {}) {
  return {
    input: `nums = ${formatValue(nums)}, target = ${target}`,
    params: ['nums', 'target'],
    code: searchCode({ safe, buggy }),
    run(t) {
      let left, right, mid
      const vars = () => ({ nums, target, left, right, mid })
      t(0, { nums, target }, `The function receives a sorted list and the target ${target}.`)
      left = 0
      t(1, vars(), 'left = 0: the first position that could hold the target.')
      right = nums.length - 1
      t(2, vars(), `right = ${right}: the last position that could hold it. The search range is [${left}, ${right}].`)
      for (;;) {
        const keepGoing = buggy ? left < right : left <= right
        const sign = buggy ? '<' : '<='
        t(
          3,
          vars(),
          keepGoing
            ? `Is left ${sign} right (${left} ${sign} ${right})? Yes: there are still candidates.`
            : buggy && left === right
              ? `Is left < right (${left} < ${right})? No, so the loop stops, but position ${left} was never checked.`
              : `Is left ${sign} right (${left} ${sign} ${right})? No: the range is empty.`,
        )
        if (!keepGoing) break
        mid = safe ? left + Math.floor((right - left) / 2) : Math.floor((left + right) / 2)
        t(
          4,
          vars(),
          safe ? `mid = ${left} + floor((${right} - ${left}) / 2) = ${mid}.` : `mid = floor((${left} + ${right}) / 2) = ${mid}.`,
        )
        const found = nums[mid] === target
        t(
          5,
          { ...vars(), 'nums[mid]': nums[mid] },
          found ? `nums[${mid}] is ${nums[mid]}, the target. Return ${mid}.` : `nums[${mid}] is ${nums[mid]}, not ${target}.`,
        )
        if (found) return mid
        if (nums[mid] < target) {
          left = mid + 1
          t(6, vars(), `${nums[mid]} < ${target}: the target can only be to the right. left = mid + 1 = ${left}.`)
        } else {
          t(6, { ...vars(), 'nums[mid]': nums[mid] }, `${nums[mid]} < ${target}? No.`)
          right = mid - 1
          t(7, vars(), `${nums[mid]} > ${target}: the target can only be to the left. right = mid - 1 = ${right}.`)
        }
      }
      t(9, vars(), 'No candidates left: the target is not in the list. Return -1.')
      return -1
    },
  }
}

const LOWER_BOUND_CODE = [
  'function lowerBound(nums: number[], target: number): number {',
  '  let left = 0;',
  '  let right = nums.length; // the answer may be "past the end"',
  '  while (left < right) {',
  '    const mid = left + Math.floor((right - left) / 2);',
  '    if (nums[mid] >= target) right = mid; // mid may be it',
  '    else left = mid + 1; // mid and all before it fail',
  '  }',
  '  return left;',
  '}',
]

// Primeira posição onde nums[i] >= target (lower bound).
export function lowerBoundTrace(nums, target) {
  return {
    input: `nums = ${formatValue(nums)}, target = ${target}`,
    params: ['nums', 'target'],
    code: LOWER_BOUND_CODE,
    run(t) {
      let left, right, mid
      const vars = () => ({ nums, target, left, right, mid })
      t(0, { nums, target }, `Find the first position where nums[i] >= ${target}.`)
      left = 0
      t(1, vars(), 'left = 0.')
      right = nums.length
      t(2, vars(), `right = ${right}, one past the last position: if no item passes, the answer is ${right}.`)
      for (;;) {
        const keepGoing = left < right
        t(
          3,
          vars(),
          keepGoing
            ? `Is left < right (${left} < ${right})? Yes: the answer is somewhere in [${left}, ${right}].`
            : `left = right = ${left}: the range has shrunk to a single answer.`,
        )
        if (!keepGoing) break
        mid = left + Math.floor((right - left) / 2)
        t(4, vars(), `mid = ${left} + floor((${right} - ${left}) / 2) = ${mid}.`)
        if (nums[mid] >= target) {
          right = mid
          t(
            5,
            { ...vars(), 'nums[mid]': nums[mid] },
            `nums[${mid}] = ${nums[mid]} >= ${target}: true. mid could be the first one, so keep it: right = ${mid}.`,
          )
        } else {
          t(5, { ...vars(), 'nums[mid]': nums[mid] }, `nums[${mid}] = ${nums[mid]} >= ${target}? No.`)
          left = mid + 1
          t(6, vars(), `False at ${mid}, so it is false at every position before it too. left = ${left}.`)
        }
      }
      t(8, vars(), `Return ${left}: the first position where the condition is true.`)
      return left
    },
  }
}

const EATING_CODE = [
  'function minEatingSpeed(piles: number[], h: number): number {',
  '  let lo = 1;',
  '  let hi = Math.max(...piles); // this speed always works',
  '  while (lo < hi) {',
  '    const mid = lo + Math.floor((hi - lo) / 2);',
  '    if (hoursAt(piles, mid) <= h) hi = mid; // fits',
  '    else lo = mid + 1; // too slow',
  '  }',
  '  return lo;',
  '}',
  '',
  'function hoursAt(piles: number[], k: number): number {',
  '  let hours = 0;',
  '  for (const p of piles) hours += Math.ceil(p / k);',
  '  return hours;',
  '}',
]

export const hoursAt = (piles, k) => piles.reduce((sum, pile) => sum + Math.ceil(pile / k), 0)

// Busca binária na resposta (LeetCode 875): a menor velocidade que cabe em h horas.
export function eatingTrace(piles, h) {
  return {
    input: `piles = ${formatValue(piles)}, h = ${h}`,
    params: ['piles', 'h'],
    code: EATING_CODE,
    run(t) {
      let lo, hi, mid
      const vars = () => ({ piles, h, lo, hi, mid })
      t(0, { piles, h }, `Piles of ${formatValue(piles)} bananas and ${h} hours. Find the slowest speed that still finishes in time.`)
      lo = 1
      t(1, vars(), 'lo = 1 banana per hour: the slowest speed possible.')
      hi = Math.max(...piles)
      t(2, vars(), `hi = ${hi}: at this speed every pile takes 1 hour, so it always works. The answer is in [${lo}, ${hi}].`)
      for (;;) {
        const keepGoing = lo < hi
        t(3, vars(), keepGoing ? `lo < hi (${lo} < ${hi}): more than one speed is still possible.` : `lo = hi = ${lo}: one speed left.`)
        if (!keepGoing) break
        mid = lo + Math.floor((hi - lo) / 2)
        t(4, vars(), `Try the speed in the middle: mid = ${mid}.`)
        let hours = 0
        for (const p of piles) {
          const cost = Math.ceil(p / mid)
          hours += cost
          t(13, { piles, k: mid, p, hours }, `Pile of ${p} at speed ${mid}: ceil(${p} / ${mid}) = ${cost} hour(s). Total so far: ${hours}.`)
        }
        if (hours <= h) {
          hi = mid
          t(5, { ...vars(), hours }, `${hours} <= ${h}: speed ${mid} fits. Maybe a slower one does too: hi = ${mid}.`)
        } else {
          t(5, { ...vars(), hours }, `${hours} <= ${h}? No: speed ${mid} is too slow.`)
          lo = mid + 1
          t(6, { ...vars(), hours }, `Every speed up to ${mid} is too slow as well. lo = ${lo}.`)
        }
      }
      t(8, vars(), `Return ${lo}: the slowest speed that finishes in ${h} hours.`)
      return lo
    },
  }
}

// Quantas checagens a busca binária faz no pior caso para n itens.
export function worstCaseChecks(n) {
  let checks = 0
  for (let size = n; size > 0; size = Math.floor(size / 2)) checks++
  return checks
}

export function checksTrace(n) {
  return {
    input: `n = ${n}`,
    params: ['n'],
    code: [
      'function worstCaseChecks(n: number): number {',
      '  let checks = 0;',
      '  while (n > 0) {',
      '    checks++; // look at the middle item',
      '    n = Math.floor(n / 2); // keep the bigger half',
      '  }',
      '  return checks;',
      '}',
    ],
    run(t) {
      let size = n
      let checks = 0
      t(0, { n: size }, `${n} sorted items. How many checks can binary search need, at most?`)
      t(1, { n: size, checks }, 'checks starts at 0.')
      for (;;) {
        t(2, { n: size, checks }, size > 0 ? `n = ${size} candidates left: keep going.` : 'n = 0: no candidates left.')
        if (size <= 0) break
        checks++
        t(3, { n: size, checks }, `Check number ${checks}: look at the middle item.`)
        const before = size
        size = Math.floor(size / 2)
        t(4, { n: size, checks }, `Worst case: not found. ${before} candidates become ${size}.`)
      }
      t(6, { n: size, checks }, `Return ${checks}. ${n} items need at most ${checks} checks.`)
      return checks
    },
  }
}

const SQRT_CODE = [
  'function mySqrt(x: number): number {',
  '  let lo = 0;',
  '  let hi = x;',
  '  while (lo < hi) {',
  '    const mid = lo + Math.ceil((hi - lo) / 2); // round up',
  '    if (mid * mid <= x) lo = mid; // mid works, try bigger',
  '    else hi = mid - 1;',
  '  }',
  '  return lo;',
  '}',
]

// Raiz quadrada inteira: a maior mid com mid * mid <= x.
export function sqrtTrace(x) {
  return {
    input: `x = ${x}`,
    params: ['x'],
    code: SQRT_CODE,
    run(t) {
      let lo, hi, mid
      const vars = () => ({ x, lo, hi, mid })
      t(0, { x }, `Find the biggest whole number whose square is at most ${x}.`)
      lo = 0
      t(1, vars(), 'lo = 0.')
      hi = x
      t(2, vars(), `hi = ${x}. The answer is in [0, ${x}].`)
      for (;;) {
        const keepGoing = lo < hi
        t(3, vars(), keepGoing ? `lo < hi (${lo} < ${hi}): keep searching.` : `lo = hi = ${lo}: done.`)
        if (!keepGoing) break
        mid = lo + Math.ceil((hi - lo) / 2)
        t(4, vars(), `mid = ${lo} + ceil((${hi} - ${lo}) / 2) = ${mid}.`)
        if (mid * mid <= x) {
          lo = mid
          t(5, { ...vars(), 'mid * mid': mid * mid }, `${mid} × ${mid} = ${mid * mid} <= ${x}: ${mid} works. lo = ${mid}.`)
        } else {
          t(5, { ...vars(), 'mid * mid': mid * mid }, `${mid} × ${mid} = ${mid * mid} > ${x}: too big.`)
          hi = mid - 1
          t(6, vars(), `hi = ${hi}.`)
        }
      }
      t(8, vars(), `Return ${lo}.`)
      return lo
    },
  }
}

export const TRACES = {
  search: searchTrace([-1, 0, 3, 5, 9, 12], 9),
  safeSearch: searchTrace([2, 4, 6, 8, 10], 10, { safe: true }),
  lowerBound: lowerBoundTrace([1, 3, 3, 5, 5, 5, 8, 9], 5),
  eating: eatingTrace([3, 6, 7, 11], 8),
  checks: checksTrace(100),
}

export const traceSteps = (trace) => runTrace(trace)
export const traceResult = (trace) => trace.run(() => {})

// Animações.

// Busca clássica em 8 itens: os ponteiros e o meio a cada rodada.
export function classicSteps(nums = [1, 3, 5, 7, 9, 11, 13, 15], target = 13) {
  const steps = []
  let left = 0
  let right = nums.length - 1
  let checks = 0
  const snap = (extra) => steps.push({ nums, target, left, right, mid: null, checks, found: null, ...extra })
  snap({
    label: `target = ${target}`,
    text: `The list is sorted. left and right mark the range that can still hold ${target}: right now, all ${nums.length} items.`,
  })
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    checks++
    if (nums[mid] === target) {
      snap({ mid, found: mid, label: `check ${checks}`, text: `Middle of [${left}, ${right}] is position ${mid}: ${nums[mid]}. Found it after ${checks} checks.` })
      break
    }
    snap({ mid, label: `check ${checks}`, text: `Middle of [${left}, ${right}] is position ${mid}, holding ${nums[mid]}. Not ${target}.` })
    if (nums[mid] < target) {
      left = mid + 1
      snap({
        label: `check ${checks}`,
        text: `${nums[mid]} < ${target}, and everything left of it is even smaller. Drop positions 0 to ${mid}: left = ${left}.`,
      })
    } else {
      right = mid - 1
      snap({ label: `check ${checks}`, text: `${nums[mid]} > ${target}: drop position ${mid} and everything after it. right = ${right}.` })
    }
  }
  steps.at(-1).text += ` A linear scan would have looked at ${nums.indexOf(target) + 1} items.`
  return steps
}

// A armadilha do "left < right": primeiro a versão com bug, depois a certa.
export function boundarySteps(nums = [2, 4, 6, 8, 10], target = 10) {
  const steps = []
  for (const buggy of [true, false]) {
    let left = 0
    let right = nums.length - 1
    const condition = buggy ? 'left < right' : 'left <= right'
    const snap = (extra) => steps.push({ nums, left, right, mid: null, buggy, label: `while (${condition})`, ...extra })
    snap({
      text: buggy
        ? `First with the bug: while (left < right). Search for ${target}, which is in the last position.`
        : `Now the correct loop: while (left <= right). Same list, same target ${target}.`,
    })
    for (;;) {
      const keepGoing = buggy ? left < right : left <= right
      if (!keepGoing) {
        snap({
          result: -1,
          text: buggy
            ? `left = right = ${left}. ${left} < ${right} is false, so the loop stops and returns -1, but nums[${left}] is ${nums[left]}. One candidate was never checked.`
            : `The range is empty: return -1.`,
        })
        break
      }
      const mid = left + Math.floor((right - left) / 2)
      if (nums[mid] === target) {
        snap({
          mid,
          result: mid,
          text:
            left === right
              ? `left = right = ${left}, and ${left} <= ${right} is true: one candidate left, and it gets checked. nums[${mid}] = ${target}: return ${mid}.`
              : `nums[${mid}] = ${target}: return ${mid}.`,
        })
        break
      }
      left = mid + 1
      snap({ mid, text: `mid = ${mid}, nums[${mid}] = ${nums[mid]} < ${target}. left = mid + 1 = ${left}.` })
    }
  }
  return steps
}

// Lower bound: a condição nums[i] >= target vira F F F T T T T T.
export function lowerBoundSteps(nums = [1, 3, 3, 5, 5, 5, 8, 9], target = 5) {
  const steps = []
  let left = 0
  let right = nums.length
  let checks = 0
  const snap = (extra) => steps.push({ nums, target, left, right, mid: null, checks, ...extra })
  snap({
    label: `nums[i] >= ${target}?`,
    text: `Ask the same yes/no question at every position: is nums[i] >= ${target}? On a sorted list the answers are all "no" first, then all "yes". We want the first "yes".`,
  })
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2)
    checks++
    if (nums[mid] >= target) {
      right = mid
      snap({ mid, label: `check ${checks}`, text: `nums[${mid}] = ${nums[mid]}: yes. The first "yes" is here or to the left, so keep mid: right = ${mid}.` })
    } else {
      left = mid + 1
      snap({ mid, label: `check ${checks}`, text: `nums[${mid}] = ${nums[mid]}: no. Everything up to ${mid} is "no" too: left = ${left}.` })
    }
  }
  snap({
    label: 'answer',
    answer: left,
    text: `left = right = ${left} after ${checks} checks. Position ${left} is the first where nums[i] >= ${target}.`,
  })
  return steps
}

// Busca na resposta: as velocidades 1..11 viram "lenta demais" ou "cabe".
export function answerSteps(piles = [3, 6, 7, 11], h = 8) {
  const max = Math.max(...piles)
  const tested = {}
  const steps = []
  let lo = 1
  let hi = max
  const snap = (extra) => steps.push({ max, lo, hi, mid: null, tested: { ...tested }, tries: Object.keys(tested).length, ...extra })
  snap({
    label: `h = ${h}`,
    text: `Piles ${formatValue(piles)}, ${h} hours. The answer is a speed between 1 and ${max}. Too slow fails, fast enough works: the "works" speeds form one block on the right.`,
  })
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const hours = hoursAt(piles, mid)
    tested[mid] = hours <= h
    if (hours <= h) {
      hi = mid
      snap({ mid, label: `k = ${mid}`, text: `Speed ${mid}: ${hours} hours, within ${h}. It works, so every faster speed works too. Look left: hi = ${mid}.` })
    } else {
      lo = mid + 1
      snap({ mid, label: `k = ${mid}`, text: `Speed ${mid}: ${hours} hours, more than ${h}. Too slow, and so is every slower speed: lo = ${lo}.` })
    }
  }
  snap({
    label: 'answer',
    answer: lo,
    text: `lo = hi = ${lo}: the slowest speed that works. Only ${Object.keys(tested).length} speeds were tried, not all ${max}.`,
  })
  return steps
}

// Um milhão de itens, cortados ao meio até sobrar nada: 20 checagens.
export function costSteps(n = 1_000_000) {
  const steps = [
    {
      label: `n = ${formatNumber(n)}`,
      left: n,
      checks: 0,
      text: `${formatNumber(n)} sorted items. Each check looks at the middle and throws away half of what is left.`,
    },
  ]
  let left = n
  let checks = 0
  while (left > 0) {
    checks++
    const after = Math.floor(left / 2)
    const last = after === 0
    steps.push({
      label: `check ${checks}`,
      left: after,
      checks,
      quick: !last && checks > 2,
      text: last
        ? `Check ${checks}: only 1 candidate was left. After ${checks} checks the search is over, out of ${formatNumber(n)} items. A linear scan could need ${formatNumber(n)}.`
        : `Check ${checks}: not the middle one. ${formatNumber(left)} candidates become ${formatNumber(after)}.`,
    })
    left = after
  }
  return steps
}

// Desafios do laboratório.
export const CHALLENGES = [
  {
    title: 'A target that is missing',
    trace: searchTrace([1, 3, 5, 7, 9], 4),
    question: 'What does search([1, 3, 5, 7, 9], 4) return?',
    options: ['-1', '1', '2', '4'],
    answer: '-1',
    hint: 'Watch left and right cross each other.',
    explanation: 'The range shrinks until left (2) passes right (1). 4 is not in the list, so the result is -1.',
  },
  {
    title: 'Counting checks',
    trace: searchTrace([2, 4, 6, 8, 10, 12, 14], 2),
    question: 'How many times is mid computed?',
    options: ['1', '2', '3', '7'],
    answer: '3',
    hint: 'Count the lines where mid gets a new value.',
    explanation: 'mid is 3, then 1, then 0, where 2 is found. 7 items need at most 3 checks.',
  },
  {
    title: 'First of the duplicates',
    trace: lowerBoundTrace([2, 4, 4, 4, 7], 4),
    question: 'What does lowerBound([2, 4, 4, 4, 7], 4) return?',
    options: ['0', '1', '3', '4'],
    answer: '1',
    hint: 'When nums[mid] >= target, right moves to mid, not mid - 1.',
    explanation: 'Position 1 is the first 4. Keeping right = mid never throws away a possible first match.',
  },
  {
    title: 'Integer square root',
    trace: sqrtTrace(17),
    question: 'What does mySqrt(17) return?',
    options: ['4', '5', '8', '17'],
    answer: '4',
    hint: 'The answer is the biggest number whose square is not above 17.',
    explanation: '4 × 4 = 16 fits and 5 × 5 = 25 does not. This is binary search on the answer: the range is the possible results, not a list.',
  },
  {
    title: 'The off-by-one bug',
    trace: searchTrace([5], 5, { buggy: true }),
    question: 'This version uses while (left < right). What does it return for nums = [5], target = 5?',
    options: ['0', '-1', 'it loops forever'],
    answer: '-1',
    hint: 'With one item, left and right both start at 0.',
    explanation: 'left = right = 0, so 0 < 0 is false and the loop never runs. The only item is never checked: use left <= right.',
  },
  {
    title: 'Cost of searching the answer',
    trace: eatingTrace([1, 4, 3, 2], 4),
    question: 'With n piles and a biggest pile of m, what is the time complexity of minEatingSpeed?',
    options: ['O(log m)', 'O(n)', 'O(n log m)', 'O(n · m)'],
    answer: 'O(n log m)',
    hint: 'How many speeds are tried, and what does each try cost?',
    explanation: 'Binary search tries about log m speeds, and each try runs hoursAt over the n piles.',
  },
]
