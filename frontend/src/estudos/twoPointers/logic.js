import { formatValue, runTrace } from '../dsa/trace.js'

// Two Pointers: funções puras do estudo. Os rastreios linha a linha, os passos
// de cada animação e os desafios do laboratório saem daqui; os componentes só
// desenham o resultado.

export { formatValue }

export const isAlnum = (ch) => /[a-z0-9]/i.test(ch)

// ---------------------------------------------------------------------------
// Rastreios (fábricas para poder usar o mesmo código com outras entradas no lab).

function reverseTrace(input) {
  return {
    input: `list = ${formatValue(input)}`,
    params: ['list'],
    code: [
      'function reverse(list: string[]): string[] {',
      '  let left = 0;',
      '  let right = list.length - 1;',
      '  while (left < right) {',
      '    [list[left], list[right]] = [list[right], list[left]];',
      '    left++;',
      '    right--;',
      '  }',
      '  return list;',
      '}',
    ],
    run(t) {
      const list = [...input]
      t(0, { list }, `The function receives a list of ${list.length} items and will reverse it in place.`)
      let left = 0
      t(1, { list, left }, 'left starts at 0, the first item.')
      let right = list.length - 1
      t(2, { list, left, right }, `right starts at ${right}, the last item.`)
      while (left < right) {
        t(3, { list, left, right }, `Is left < right (${left} < ${right})? Yes, there is still a pair to swap.`)
        const a = list[left]
        const b = list[right]
        ;[list[left], list[right]] = [list[right], list[left]]
        t(4, { list, left, right }, `Swap "${a}" and "${b}": list is now ${formatValue(list)}.`)
        left++
        t(5, { list, left, right }, `left moves in to ${left}.`)
        right--
        t(6, { list, left, right }, `right moves in to ${right}.`)
      }
      t(
        3,
        { list, left, right },
        left === right
          ? `Is left < right (${left} < ${right})? No, both point to the middle item, which stays where it is.`
          : `Is left < right (${left} < ${right})? No, the pointers crossed: every pair was swapped.`,
      )
      t(8, { list }, `Return ${formatValue(list)}. No second list was needed.`)
    },
  }
}

// Par com soma alvo numa lista ORDENADA.
export function pairSum(nums, target) {
  let left = 0
  let right = nums.length - 1
  while (left < right) {
    const sum = nums[left] + nums[right]
    if (sum === target) return [left, right]
    if (sum < target) left++
    else right--
  }
  return []
}

function pairSumTrace(nums, target) {
  return {
    input: `nums = ${formatValue(nums)} (sorted), target = ${target}`,
    params: ['nums', 'target'],
    code: [
      'function pairSum(nums: number[], target: number) {',
      '  let left = 0;',
      '  let right = nums.length - 1;',
      '  while (left < right) {',
      '    const sum = nums[left] + nums[right];',
      '    if (sum === target) return [left, right];',
      '    if (sum < target) left++;',
      '    else right--;',
      '  }',
      '  return [];',
      '}',
    ],
    run(t) {
      t(0, { nums, target }, `The function receives a sorted list and the target ${target}.`)
      let left = 0
      t(1, { nums, target, left }, 'left starts at 0, the smallest number.')
      let right = nums.length - 1
      t(2, { nums, target, left, right }, `right starts at ${right}, the largest number.`)
      while (left < right) {
        t(3, { target, left, right }, `Is left < right (${left} < ${right})? Yes.`)
        const sum = nums[left] + nums[right]
        t(4, { target, left, right, sum }, `sum = nums[${left}] + nums[${right}] = ${nums[left]} + ${nums[right]} = ${sum}.`)
        if (sum === target) {
          t(5, { target, left, right, sum }, `${sum} equals the target: return [${left}, ${right}].`)
          return
        }
        t(5, { target, left, right, sum }, `${sum} is not ${target}.`)
        if (sum < target) {
          left++
          t(6, { target, left, right, sum }, `${sum} < ${target}: too small. Only a bigger left value can help, so left moves to ${left}.`)
        } else {
          right--
          t(7, { target, left, right, sum }, `${sum} > ${target}: too big. Only a smaller right value can help, so right moves to ${right}.`)
        }
      }
      t(9, { target, left, right }, 'The pointers met without finding the target: return [].')
    },
  }
}

export function isPalindrome(s) {
  let left = 0
  let right = s.length - 1
  while (left < right) {
    while (left < right && !isAlnum(s[left])) left++
    while (left < right && !isAlnum(s[right])) right--
    if (s[left].toLowerCase() !== s[right].toLowerCase()) return false
    left++
    right--
  }
  return true
}

const show = (ch) => (ch === ' ' ? 'a space' : `"${ch}"`)

function palindromeTrace(s) {
  return {
    input: `s = "${s}"`,
    params: ['s'],
    code: [
      'const isAlnum = (c: string) => /[a-z0-9]/i.test(c);',
      '',
      'function isPalindrome(s: string): boolean {',
      '  let left = 0;',
      '  let right = s.length - 1;',
      '  while (left < right) {',
      '    while (left < right && !isAlnum(s[left])) left++;',
      '    while (left < right && !isAlnum(s[right])) right--;',
      '    if (s[left].toLowerCase() !== s[right].toLowerCase()) {',
      '      return false;',
      '    }',
      '    left++;',
      '    right--;',
      '  }',
      '  return true;',
      '}',
    ],
    run(t) {
      t(2, { s }, `The function receives "${s}" (${s.length} characters, counting spaces and punctuation).`)
      let left = 0
      t(3, { s, left }, 'left starts at 0.')
      let right = s.length - 1
      t(4, { s, left, right }, `right starts at ${right}, the last character.`)
      while (left < right) {
        t(5, { left, right }, `Is left < right (${left} < ${right})? Yes.`)
        while (left < right && !isAlnum(s[left])) {
          const ch = s[left]
          left++
          t(6, { left, right }, `s[${left - 1}] is ${show(ch)}, not a letter or digit: skip it, left = ${left}.`)
        }
        while (left < right && !isAlnum(s[right])) {
          const ch = s[right]
          right--
          t(7, { left, right }, `s[${right + 1}] is ${show(ch)}, not a letter or digit: skip it, right = ${right}.`)
        }
        const a = s[left].toLowerCase()
        const b = s[right].toLowerCase()
        const vars = { left, right, 's[left]': s[left], 's[right]': s[right] }
        if (a !== b) {
          t(8, vars, `Compare "${s[left]}" with "${s[right]}" ignoring case: "${a}" vs "${b}", different.`)
          t(9, vars, 'A mismatch: return false.')
          return
        }
        t(
          8,
          vars,
          left === right
            ? `left and right are both ${left}: a character always matches itself.`
            : `Compare "${s[left]}" with "${s[right]}" ignoring case: both are "${a}", so they match.`,
        )
        left++
        t(11, { left, right }, `left moves in to ${left}.`)
        right--
        t(12, { left, right }, `right moves in to ${right}.`)
      }
      t(5, { left, right }, `Is left < right (${left} < ${right})? No, the pointers met or crossed.`)
      t(14, { s }, 'Every pair matched: return true.')
    },
  }
}

export function removeDuplicates(input) {
  const nums = [...input]
  if (nums.length === 0) return { length: 0, nums }
  let slow = 0
  for (let fast = 1; fast < nums.length; fast++) {
    if (nums[fast] !== nums[slow]) {
      slow++
      nums[slow] = nums[fast]
    }
  }
  return { length: slow + 1, nums }
}

function removeDuplicatesTrace(input) {
  return {
    input: `nums = ${formatValue(input)} (sorted)`,
    params: ['nums'],
    code: [
      'function removeDuplicates(nums: number[]): number {',
      '  if (nums.length === 0) return 0;',
      '  let slow = 0;',
      '  for (let fast = 1; fast < nums.length; fast++) {',
      '    if (nums[fast] !== nums[slow]) {',
      '      slow++;',
      '      nums[slow] = nums[fast];',
      '    }',
      '  }',
      '  return slow + 1;',
      '}',
    ],
    run(t) {
      const nums = [...input]
      t(0, { nums }, `The function receives a sorted list of ${nums.length} numbers.`)
      t(1, { nums }, 'The list is not empty, so keep going.')
      let slow = 0
      t(2, { nums, slow }, 'slow = 0: the first item is always kept. slow marks the end of the unique part.')
      for (let fast = 1; fast < nums.length; fast++) {
        t(3, { nums, slow, fast }, `fast = ${fast}: the scout looks at nums[${fast}] = ${nums[fast]}.`)
        const fresh = nums[fast] !== nums[slow]
        t(
          4,
          { nums, slow, fast },
          fresh
            ? `${nums[fast]} differs from nums[${slow}] = ${nums[slow]}: a new value.`
            : `${nums[fast]} equals nums[${slow}] = ${nums[slow]}: a repeat, so slow stays put.`,
        )
        if (fresh) {
          slow++
          t(5, { nums, slow, fast }, `slow moves to ${slow}.`)
          nums[slow] = nums[fast]
          t(6, { nums, slow, fast }, `Copy ${nums[fast]} into nums[${slow}]: nums is now ${formatValue(nums)}.`)
        }
      }
      t(9, { nums, slow }, `Return slow + 1 = ${slow + 1}: the first ${slow + 1} items, ${formatValue(nums.slice(0, slow + 1))}, are the unique values.`)
    },
  }
}

export const REVERSE_LIST = ['s', 't', 'r', 'e', 'a', 'm']
export const PAIR_NUMS = [1, 3, 4, 6, 8, 11]
export const PAIR_TARGET = 10
export const PALINDROME = 'Taco cat!'
export const DUP_NUMS = [1, 1, 2, 3, 3, 4]

export const TRACES = {
  reverse: reverseTrace(REVERSE_LIST),
  pairSum: pairSumTrace(PAIR_NUMS, PAIR_TARGET),
  palindrome: palindromeTrace(PALINDROME),
  removeDuplicates: removeDuplicatesTrace(DUP_NUMS),
}

export const traceSteps = (trace) => runTrace(trace)

// ---------------------------------------------------------------------------
// Animações. Cada passo tem `text`, `label`, um contador e o estado do desenho.

// Capítulo 1: inverter trocando as pontas, com os ponteiros andando para o meio.
export function reverseSteps(input = REVERSE_LIST) {
  const list = [...input]
  let left = 0
  let right = list.length - 1
  let swaps = 0
  const steps = [
    {
      label: `n = ${list.length}`,
      count: 0,
      list: [...list],
      left,
      right,
      swapped: false,
      text: 'Reverse the word without a second list. One pointer starts at each end.',
    },
  ]
  while (left < right) {
    const a = list[left]
    const b = list[right]
    ;[list[left], list[right]] = [list[right], list[left]]
    swaps++
    steps.push({
      label: `left = ${left}, right = ${right}`,
      count: swaps,
      list: [...list],
      left,
      right,
      swapped: true,
      text: `Swap the two ends: "${a}" goes to position ${right} and "${b}" to position ${left}.`,
    })
    left++
    right--
    steps.push({
      label: `left = ${left}, right = ${right}`,
      count: swaps,
      list: [...list],
      left,
      right,
      swapped: false,
      quick: true,
      text: left < right ? 'Both pointers take one step toward the middle.' : 'The pointers crossed: nothing left to swap.',
    })
  }
  steps.push({
    ...steps.at(-1),
    done: true,
    quick: false,
    text: `"${input.join('')}" became "${list.join('')}" with ${swaps} swaps for ${list.length} letters: n / 2 swaps, O(n) time and O(1) extra memory.`,
  })
  return steps
}

// Capítulo 2: par com soma alvo; cada passo descarta uma ponta.
export function pairSumSteps(nums = PAIR_NUMS, target = PAIR_TARGET) {
  let left = 0
  let right = nums.length - 1
  let checks = 0
  const out = []
  const steps = [
    {
      label: `target = ${target}`,
      count: 0,
      left,
      right,
      out: [],
      sum: null,
      found: false,
      text: `The list is sorted. Find two numbers that add up to ${target}. Start with the smallest (left) and the largest (right).`,
    },
  ]
  while (left < right) {
    const sum = nums[left] + nums[right]
    checks++
    if (sum === target) {
      steps.push({
        label: `target = ${target}`,
        count: checks,
        left,
        right,
        out: [...out],
        sum,
        found: true,
        text: `${nums[left]} + ${nums[right]} = ${sum}. Found it: indices [${left}, ${right}] after only ${checks} sums.`,
      })
      return steps
    }
    if (sum < target) {
      steps.push({
        label: `target = ${target}`,
        count: checks,
        left,
        right,
        out: [...out],
        sum,
        found: false,
        text: `${nums[left]} + ${nums[right]} = ${sum}, too small. Even the largest partner is not enough for ${nums[left]}, so ${nums[left]} is ruled out: left moves right.`,
      })
      out.push(left)
      left++
    } else {
      steps.push({
        label: `target = ${target}`,
        count: checks,
        left,
        right,
        out: [...out],
        sum,
        found: false,
        text: `${nums[left]} + ${nums[right]} = ${sum}, too big. Even the smallest partner is too much for ${nums[right]}, so ${nums[right]} is ruled out: right moves left.`,
      })
      out.push(right)
      right--
    }
  }
  return steps
}

// Capítulo 3: palíndromo, pulando o que não é letra nem número.
export function palindromeSteps(s = PALINDROME) {
  let left = 0
  let right = s.length - 1
  let compares = 0
  const skipped = []
  const matched = []
  const snap = (extra) => ({ label: `"${s}"`, count: compares, left, right, skipped: [...skipped], matched: [...matched], ...extra })
  const steps = [snap({ text: 'Read from both ends at once. Spaces and punctuation are ignored, and "T" counts the same as "t".' })]
  while (left < right) {
    while (left < right && !isAlnum(s[left])) {
      skipped.push(left)
      steps.push(snap({ text: `Position ${left} is ${show(s[left])}: not a letter or digit, so left skips it.` }))
      left++
    }
    while (left < right && !isAlnum(s[right])) {
      skipped.push(right)
      steps.push(snap({ text: `Position ${right} is ${show(s[right])}: not a letter or digit, so right skips it.` }))
      right--
    }
    compares++
    const a = s[left].toLowerCase()
    const b = s[right].toLowerCase()
    if (a !== b) {
      steps.push(snap({ mismatch: true, text: `"${s[left]}" and "${s[right]}" differ: not a palindrome.` }))
      return steps
    }
    matched.push(left, right)
    steps.push(
      snap({
        text:
          left === right
            ? `Both pointers reached "${s[left]}", the middle letter. Nothing left to compare.`
            : `"${s[left]}" and "${s[right]}" match (case ignored). Both pointers move in.`,
      }),
    )
    left++
    right--
  }
  steps.push(snap({ done: true, text: `Every pair matched: "${s}" is a palindrome. ${compares} comparisons for ${s.length} characters.` }))
  return steps
}

// Capítulo 4: tirar repetidos no lugar, com slow (escritor) e fast (batedor).
export function removeSteps(input = DUP_NUMS) {
  const nums = [...input]
  let slow = 0
  const steps = [
    {
      label: `n = ${nums.length}`,
      count: 0,
      nums: [...nums],
      slow,
      fast: null,
      text: 'The list is sorted, so repeats sit side by side. slow marks the last kept value; fast scouts ahead.',
    },
  ]
  for (let fast = 1; fast < nums.length; fast++) {
    if (nums[fast] !== nums[slow]) {
      slow++
      nums[slow] = nums[fast]
      steps.push({
        label: `slow = ${slow}, fast = ${fast}`,
        count: slow + 1,
        nums: [...nums],
        slow,
        fast,
        wrote: true,
        text: `fast finds ${nums[fast]}, a new value. slow steps forward and ${nums[fast]} is copied to position ${slow}.`,
      })
    } else {
      steps.push({
        label: `slow = ${slow}, fast = ${fast}`,
        count: slow + 1,
        nums: [...nums],
        slow,
        fast,
        text: `fast finds ${nums[fast]}, the same as nums[${slow}]. A repeat: slow does not move.`,
      })
    }
  }
  steps.push({
    ...steps.at(-1),
    fast: null,
    done: true,
    text: `fast reached the end. The first ${slow + 1} positions hold the unique values; what comes after them does not matter. Return ${slow + 1}.`,
  })
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório.

export const OPTIONS_BIG_O = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)']

export const CHALLENGES = [
  {
    title: 'Pair with a target sum',
    trace: pairSumTrace([2, 4, 5, 7, 9], 12),
    question: 'What does pairSum([2, 4, 5, 7, 9], 12) return?',
    options: ['[0, 4]', '[1, 3]', '[2, 3]', '[]'],
    answer: '[2, 3]',
    hint: 'Follow the sums: 11, then 13, then…',
    explanation: '2 + 9 = 11 moves left, 4 + 9 = 13 moves right, 4 + 7 = 11 moves left, and 5 + 7 = 12.',
  },
  {
    title: 'Which pointer moves?',
    trace: pairSumTrace([1, 2, 6, 9], 8),
    question: 'In pairSum([1, 2, 6, 9], 8), the first sum is 1 + 9 = 10. Which pointer moves next?',
    options: ['left', 'right', 'both', 'neither'],
    answer: 'right',
    hint: 'Is 10 too big or too small for the target 8?',
    explanation: '10 is too big, and only a smaller right value can bring the sum down.',
  },
  {
    title: 'A palindrome?',
    trace: palindromeTrace('race a car'),
    question: 'What does isPalindrome("race a car") return?',
    options: ['true', 'false'],
    answer: 'false',
    hint: 'Without spaces it reads "raceacar". Compare it from both ends.',
    explanation: 'The fourth pair compares "e" with "a": they differ.',
  },
  {
    title: 'Remove duplicates',
    trace: removeDuplicatesTrace([0, 0, 1, 1, 1, 2]),
    question: 'What does removeDuplicates([0, 0, 1, 1, 1, 2]) return?',
    options: ['2', '3', '4', '6'],
    answer: '3',
    hint: 'How many different values are in the list?',
    explanation: 'The unique values are 0, 1 and 2, so slow ends at index 2 and the function returns 3.',
  },
  {
    title: 'Cost of pairSum',
    trace: pairSumTrace([1, 3, 5, 7, 9, 11], 50),
    question: 'In the worst case, what is the time complexity of pairSum?',
    options: OPTIONS_BIG_O,
    answer: 'O(n)',
    hint: 'Every round, one of the pointers moves one step. How many rounds until they meet?',
    explanation: 'Each round discards one item, so there are at most n - 1 rounds.',
  },
  {
    title: 'Memory of reverse',
    trace: reverseTrace(['a', 'b', 'c', 'd', 'e']),
    question: 'How much extra memory does reverse use?',
    options: OPTIONS_BIG_O,
    answer: 'O(1)',
    hint: 'Besides the list itself, which variables does it create?',
    explanation: 'Only two indices, left and right, whatever the size of the list.',
  },
]
