import { formatValue, runTrace } from '../dsa/trace.js'

// Big O: funções puras do estudo. As curvas de crescimento, os passos de cada
// animação e o rastreio linha a linha dos códigos saem daqui; os componentes
// só desenham o resultado.

export const GROWTH = [
  { id: 'constant', label: 'O(1)', name: 'Constant', f: () => 1 },
  { id: 'log', label: 'O(log n)', name: 'Logarithmic', f: (n) => Math.log2(n) },
  { id: 'linear', label: 'O(n)', name: 'Linear', f: (n) => n },
  { id: 'nlogn', label: 'O(n log n)', name: 'Linearithmic', f: (n) => n * Math.log2(n) },
  { id: 'quadratic', label: 'O(n²)', name: 'Quadratic', f: (n) => n * n },
  { id: 'exponential', label: 'O(2ⁿ)', name: 'Exponential', f: (n) => 2 ** n },
]

export const OPTIONS = GROWTH.map((item) => item.label)

export const formatNumber = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 1 })

export { formatValue }

// Cada código de exemplo: as linhas, a entrada usada, os parâmetros da função e
// `run`, que refaz a execução de verdade chamando t(linha, variáveis, explicação).
export const TRACES = {
  firstItem: {
    input: 'list = [7, 3, 9, 4]',
    params: ['list'],
    code: [
      'function firstItem(list: number[]): number {',
      '  return list[0]; // one access, whatever the size',
      '}',
    ],
    run(t) {
      const list = [7, 3, 9, 4]
      t(0, { list }, 'The function receives the list as its parameter.')
      t(1, { list, 'list[0]': list[0] }, `It reads position 0 and returns ${list[0]}. One access, no matter how long the list is.`)
    },
  },
  binarySearch: {
    input: 'list = [2, 5, 8, 12, 16, 23, 38, 56], target = 23',
    params: ['list', 'target'],
    code: [
      'function binarySearch(list: number[], target: number): number {',
      '  let left = 0;',
      '  let right = list.length - 1;',
      '  while (left <= right) {',
      '    const mid = Math.floor((left + right) / 2);',
      '    if (list[mid] === target) return mid;',
      '    if (list[mid] < target) left = mid + 1;',
      '    else right = mid - 1;',
      '  }',
      '  return -1;',
      '}',
    ],
    run(t) {
      const list = [2, 5, 8, 12, 16, 23, 38, 56]
      const target = 23
      let left, right, mid
      const vars = () => ({ list, target, left, right, mid })
      t(0, { list, target }, `The function receives a sorted list and the target ${target} as parameters.`)
      left = 0
      t(1, vars(), 'left starts at 0, the first position.')
      right = list.length - 1
      t(2, vars(), `right starts at ${right}, the last position.`)
      while (left <= right) {
        t(3, vars(), `Is left <= right (${left} <= ${right})? Yes, there are still items to check.`)
        mid = Math.floor((left + right) / 2)
        t(4, vars(), `mid = (${left} + ${right}) / 2, rounded down = ${mid}.`)
        const found = list[mid] === target
        t(
          5,
          { ...vars(), 'list[mid]': list[mid] },
          found
            ? `list[${mid}] is ${list[mid]}, equal to the target. Found it: return ${mid}.`
            : `list[${mid}] is ${list[mid]}, not the target.`,
        )
        if (found) return
        if (list[mid] < target) {
          left = mid + 1
          t(6, vars(), `${list[mid]} < ${target}, so the target is in the right half. left moves to ${left}: half of the list is discarded.`)
        } else {
          right = mid - 1
          t(7, vars(), `${list[mid]} > ${target}, so the target is in the left half. right moves to ${right}.`)
        }
      }
      t(9, vars(), 'No items left to check: return -1.')
    },
  },
  linearSearch: {
    input: 'list = [4, 9, 2, 7], target = 7',
    params: ['list', 'target'],
    code: [
      'function linearSearch(list: number[], target: number): number {',
      '  for (let i = 0; i < list.length; i++) {',
      '    if (list[i] === target) return i;',
      '  }',
      '  return -1;',
      '}',
    ],
    run(t) {
      const list = [4, 9, 2, 7]
      const target = 7
      t(0, { list, target }, `The function receives the list and the target ${target} as parameters.`)
      for (let i = 0; i < list.length; i++) {
        t(1, { list, target, i }, `i = ${i}: look at the item in position ${i}.`)
        const found = list[i] === target
        t(
          2,
          { list, target, i, 'list[i]': list[i] },
          found ? `list[${i}] is ${list[i]}, equal to the target. Found it: return ${i}.` : `list[${i}] is ${list[i]}, not ${target}, so keep going.`,
        )
        if (found) return
      }
      t(4, { list, target }, 'Not found: return -1.')
    },
  },
  mergeSort: {
    input: 'list = [5, 2, 4, 1]',
    params: ['list'],
    code: [
      'function mergeSort(list: number[]): number[] {',
      '  if (list.length <= 1) return list;',
      '  const mid = Math.floor(list.length / 2);',
      '  const left = mergeSort(list.slice(0, mid));',
      '  const right = mergeSort(list.slice(mid));',
      '  const out: number[] = [];',
      '  let i = 0;',
      '  let j = 0;',
      '  while (i < left.length && j < right.length) {',
      '    out.push(left[i] <= right[j] ? left[i++] : right[j++]);',
      '  }',
      '  return out.concat(left.slice(i), right.slice(j));',
      '}',
    ],
    run(t) {
      function sort(list, depth) {
        t(0, { list, depth }, `mergeSort received ${formatValue(list)} as its parameter.`)
        t(
          1,
          { list, depth },
          list.length <= 1
            ? `Only ${list.length} item: already sorted. Return ${formatValue(list)}.`
            : `${list.length} items, so it must split the list.`,
        )
        if (list.length <= 1) return list
        const mid = Math.floor(list.length / 2)
        t(2, { list, mid, depth }, `mid = ${mid}: the list is cut here.`)
        t(3, { list, mid, depth }, `Call mergeSort with ${formatValue(list.slice(0, mid))}, the left half, as the parameter.`)
        const left = sort(list.slice(0, mid), depth + 1)
        t(4, { list, mid, left, depth }, `left came back sorted. Now call mergeSort with ${formatValue(list.slice(mid))}, the right half.`)
        const right = sort(list.slice(mid), depth + 1)
        const out = []
        let i = 0
        let j = 0
        t(5, { left, right, out, depth }, 'Both halves came back sorted. out starts empty.')
        t(6, { left, right, out, i, depth }, 'i = 0 points to the first item of left.')
        t(7, { left, right, out, i, j, depth }, 'j = 0 points to the first item of right.')
        while (i < left.length && j < right.length) {
          const a = left[i]
          const b = right[j]
          out.push(a <= b ? left[i++] : right[j++])
          t(9, { left, right, out, i, j, depth }, `Compare ${a} with ${b}: the smaller one, ${Math.min(a, b)}, goes into out.`)
        }
        const result = out.concat(left.slice(i), right.slice(j))
        t(11, { left, right, out, depth }, `Append what is left and return ${formatValue(result)}.`)
        return result
      }
      sort([5, 2, 4, 1], 0)
    },
  },
  bubbleSort: {
    input: 'list = [4, 2, 5, 1]',
    params: ['list'],
    code: [
      'function bubbleSort(list: number[]): number[] {',
      '  for (let i = 0; i < list.length; i++) {',
      '    for (let j = 0; j < list.length - i - 1; j++) {',
      '      if (list[j] > list[j + 1]) {',
      '        [list[j], list[j + 1]] = [list[j + 1], list[j]];',
      '      }',
      '    }',
      '  }',
      '  return list;',
      '}',
    ],
    run(t) {
      const list = [4, 2, 5, 1]
      t(0, { list }, 'The function receives the list as its parameter.')
      for (let i = 0; i < list.length; i++) {
        t(1, { list, i }, `Outer loop, round i = ${i}: the largest remaining item will move to the end.`)
        for (let j = 0; j < list.length - i - 1; j++) {
          t(2, { list, i, j }, `Inner loop, j = ${j}: compare positions ${j} and ${j + 1}.`)
          const swap = list[j] > list[j + 1]
          t(
            3,
            { list, i, j, 'list[j]': list[j], 'list[j + 1]': list[j + 1] },
            `Is ${list[j]} > ${list[j + 1]}? ${swap ? 'Yes, they are out of order.' : 'No, they are already in order.'}`,
          )
          if (swap) {
            ;[list[j], list[j + 1]] = [list[j + 1], list[j]]
            t(4, { list, i, j }, `Swap them: list is now ${formatValue(list)}.`)
          }
        }
      }
      t(8, { list }, `Return the sorted list: ${formatValue(list)}.`)
    },
  },
  subsets: {
    input: 'items = [1, 2, 3]',
    params: ['items'],
    code: [
      'function subsets(items: number[]): number[][] {',
      '  if (items.length === 0) return [[]];',
      '  const [first, ...rest] = items;',
      '  const without = subsets(rest);',
      '  const withFirst = without.map((s) => [first, ...s]);',
      '  return [...without, ...withFirst];',
      '}',
    ],
    run(t) {
      function all(items, depth) {
        t(0, { items, depth }, `subsets received ${formatValue(items)} as its parameter.`)
        t(
          1,
          { items, depth },
          items.length === 0 ? 'Empty list: return [[]], only the empty subset.' : 'There are still items, so keep going.',
        )
        if (items.length === 0) return [[]]
        const [first, ...rest] = items
        t(2, { items, first, rest, depth }, `first = ${first} and rest = ${formatValue(rest)}.`)
        t(3, { items, first, rest, depth }, `Call subsets with ${formatValue(rest)} as the parameter.`)
        const without = all(rest, depth + 1)
        const withFirst = without.map((s) => [first, ...s])
        t(4, { items, first, without, withFirst, depth }, `Put ${first} in front of every subset in without.`)
        const result = [...without, ...withFirst]
        t(5, { items, without, withFirst, depth }, `Return ${result.length} subsets: every new item doubles the count.`)
        return result
      }
      all([1, 2, 3], 0)
    },
  },
  lastItem: {
    input: 'list = [4, 8, 15, 16, 23]',
    params: ['list'],
    code: ['function lastItem(list: number[]) {', '  return list[list.length - 1];', '}'],
    run(t) {
      const list = [4, 8, 15, 16, 23]
      t(0, { list }, 'The function receives the list as its parameter.')
      t(
        1,
        { list, 'list.length - 1': list.length - 1 },
        `list.length - 1 = ${list.length - 1}, so it returns list[${list.length - 1}] = ${list.at(-1)}. A single access.`,
      )
    },
  },
  sum: {
    input: 'list = [3, 5, 2, 6]',
    params: ['list'],
    code: ['function sum(list: number[]) {', '  let total = 0;', '  for (const x of list) total += x;', '  return total;', '}'],
    run(t) {
      const list = [3, 5, 2, 6]
      let total = 0
      t(0, { list }, 'The function receives the list as its parameter.')
      t(1, { list, total }, 'total starts at 0.')
      for (const x of list) {
        const before = total
        total += x
        t(2, { list, x, total }, `x = ${x}: total goes from ${before} to ${total}.`)
      }
      t(3, { list, total }, `Return ${total}. The loop ran once for each item.`)
    },
  },
  halvings: {
    input: 'n = 16',
    params: ['n'],
    code: [
      'function halvings(n: number) {',
      '  let count = 0;',
      '  while (n > 1) {',
      '    n = Math.floor(n / 2);',
      '    count++;',
      '  }',
      '  return count;',
      '}',
    ],
    run(t) {
      let n = 16
      let count = 0
      t(0, { n }, 'The function receives n = 16 as its parameter.')
      t(1, { n, count }, 'count starts at 0.')
      for (;;) {
        t(2, { n, count }, n > 1 ? `Is n > 1? Yes (${n}).` : `Is n > 1? No (${n}). Leave the loop.`)
        if (n <= 1) break
        const before = n
        n = Math.floor(n / 2)
        t(3, { n, count }, `n was ${before} and is now ${n}: cut in half.`)
        count++
        t(4, { n, count }, `count = ${count}.`)
      }
      t(6, { n, count }, `Return ${count}. Only ${count} rounds for n = 16.`)
    },
  },
  hasDuplicate: {
    input: 'list = [4, 1, 7, 2]',
    params: ['list'],
    code: [
      'function hasDuplicate(list: number[]) {',
      '  for (let i = 0; i < list.length; i++) {',
      '    for (let j = i + 1; j < list.length; j++) {',
      '      if (list[i] === list[j]) return true;',
      '    }',
      '  }',
      '  return false;',
      '}',
    ],
    run(t) {
      const list = [4, 1, 7, 2]
      let comparisons = 0
      t(0, { list }, 'The function receives the list as its parameter.')
      for (let i = 0; i < list.length; i++) {
        t(1, { list, i }, `Outer loop: i = ${i}.`)
        for (let j = i + 1; j < list.length; j++) {
          t(2, { list, i, j }, `Inner loop: j = ${j}.`)
          comparisons++
          const same = list[i] === list[j]
          t(
            3,
            { list, i, j, 'list[i]': list[i], 'list[j]': list[j] },
            `Compare ${list[i]} with ${list[j]}: ${same ? 'equal, return true.' : `different. That was comparison ${comparisons}.`}`,
          )
          if (same) return
        }
      }
      t(6, { list }, `No equal pair: return false. It took ${comparisons} comparisons for 4 items.`)
    },
  },
  sortThenPrint: {
    input: 'list = [9, 4, 7, 1]',
    params: ['list'],
    code: [
      'function sortThenPrint(list: number[]) {',
      '  const sorted = [...list].sort((a, b) => a - b);',
      '  for (const x of sorted) console.log(x);',
      '}',
    ],
    run(t) {
      const list = [9, 4, 7, 1]
      t(0, { list }, 'The function receives the list as its parameter.')
      const sorted = list.toSorted((a, b) => a - b)
      t(1, { list, sorted }, 'Sort a copy of the list. Sorting costs n log n: this is the heavy part.')
      for (const x of sorted) t(2, { sorted, x }, `x = ${x}: print ${x}. This loop costs only n.`)
    },
  },
  fib: {
    input: 'fib(4)',
    params: ['n'],
    code: [
      'function fib(n: number): number {',
      '  if (n <= 1) return n;',
      '  return fib(n - 1) + fib(n - 2);',
      '}',
    ],
    run(t) {
      function fib(n, depth) {
        t(0, { n, depth }, `fib received n = ${n} as its parameter.`)
        t(1, { n, depth }, n <= 1 ? `Is n <= 1? Yes: return ${n}.` : `Is n <= 1? No (${n}), so it needs two calls.`)
        if (n <= 1) return n
        t(2, { n, depth }, `Call fib(${n - 1}) and then fib(${n - 2}): two new calls.`)
        const a = fib(n - 1, depth + 1)
        const b = fib(n - 2, depth + 1)
        t(2, { n, a, b, depth }, `fib(${n - 1}) + fib(${n - 2}) = ${a} + ${b} = ${a + b}.`)
        return a + b
      }
      fib(4, 0)
    },
  },
  sumTo: {
    input: 'n = 4',
    params: ['n'],
    code: [
      'function sumTo(n: number): number {',
      '  if (n === 0) return 0;',
      '  return n + sumTo(n - 1); // this call waits on the stack',
      '}',
    ],
    run(t) {
      function sumTo(n, depth) {
        t(0, { n, depth }, `sumTo(${n}) starts: a new frame with its own n = ${n} goes on top of the call stack.`)
        t(
          1,
          { n, depth },
          n === 0 ? 'n is 0: the base case. Return 0, the deepest frame is about to be freed.' : `n is ${n}, not 0, so it cannot answer yet.`,
        )
        if (n === 0) return 0
        t(2, { n, depth }, `It calls sumTo(${n - 1}) and waits. Frames on the stack right now: ${depth + 1}.`)
        const rest = sumTo(n - 1, depth + 1)
        t(2, { n, rest, depth }, `sumTo(${n - 1}) came back with ${rest}. Return ${n} + ${rest} = ${n + rest} and free this frame.`)
        return n + rest
      }
      const total = sumTo(4, 0)
      t(2, { total, depth: 0 }, `Final answer: return ${total}. At the deepest point, 5 frames were stacked for n = 4: O(n) extra space.`)
    },
  },
  reverseInPlace: {
    input: 'list = [1, 2, 3, 4, 5]',
    params: ['list'],
    code: [
      'function reverse(list: number[]): number[] {',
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
      const list = [1, 2, 3, 4, 5]
      let left, right
      const vars = () => ({ list, left, right })
      t(0, { list }, 'The function receives the list. It will reverse it without creating a second array.')
      left = 0
      t(1, vars(), 'left starts at 0, the first position.')
      right = list.length - 1
      t(2, vars(), `right starts at ${right}, the last position.`)
      for (;;) {
        const go = left < right
        t(3, vars(), go ? `Is left < right (${left} < ${right})? Yes, there is still a pair to swap.` : `Is left < right (${left} < ${right})? No: the indices met in the middle.`)
        if (!go) break
        const a = list[left]
        const b = list[right]
        ;[list[left], list[right]] = [list[right], list[left]]
        t(4, vars(), `Swap list[${left}] = ${a} with list[${right}] = ${b}. list is now ${formatValue(list)}.`)
        left++
        t(5, vars(), `left moves right to ${left}.`)
        right--
        t(6, vars(), `right moves left to ${right}.`)
      }
      t(8, vars(), `Return ${formatValue(list)}. About n / 2 swaps and only two index variables: O(n) time, O(1) extra space.`)
    },
  },
  reverseString: {
    input: 's = "hello"',
    params: ['s'],
    code: [
      'function reverseString(s: string): string {',
      "  const chars = s.split(''); // strings cannot change: copy",
      '  let left = 0;',
      '  let right = chars.length - 1;',
      '  while (left < right) {',
      '    [chars[left], chars[right]] = [chars[right], chars[left]];',
      '    left++; right--;',
      '  }',
      "  return chars.join('');",
      '}',
    ],
    run(t) {
      const s = 'hello'
      const chars = s.split('')
      let left, right
      const vars = () => ({ s, chars, left, right })
      t(0, { s }, `The function receives the string "${s}".`)
      t(1, vars(), 'A JS string cannot be edited in place, so split it into an array of characters: one copy, O(n) space.')
      left = 0
      t(2, vars(), 'left starts at 0.')
      right = chars.length - 1
      t(3, vars(), `right starts at ${right}, the last character.`)
      for (;;) {
        const go = left < right
        t(4, vars(), go ? `Is ${left} < ${right}? Yes, swap another pair.` : `Is ${left} < ${right}? No: the indices met in the middle.`)
        if (!go) break
        const a = chars[left]
        const b = chars[right]
        ;[chars[left], chars[right]] = [chars[right], chars[left]]
        t(5, vars(), `Swap "${a}" and "${b}": chars is now ${formatValue(chars)}.`)
        left++
        right--
        t(6, vars(), `Move both indices toward the middle: left = ${left}, right = ${right}.`)
      }
      t(8, { s, chars, result: chars.join('') }, `join builds the final string once: return "${chars.join('')}".`)
    },
  },
  buildReversed: {
    input: 'list = [1, 2, 3, 4]',
    params: ['list'],
    code: [
      'function buildReversed(list: number[]) {',
      '  const out: number[] = [];',
      '  for (const x of list) out.unshift(x); // insert at index 0',
      '  return out;',
      '}',
    ],
    run(t) {
      const list = [1, 2, 3, 4]
      const out = []
      t(0, { list }, 'The function receives the list as its parameter.')
      t(1, { list, out }, 'out starts empty.')
      for (const x of list) {
        const moved = out.length
        out.unshift(x)
        t(2, { list, x, out }, `unshift(${x}) puts ${x} at index 0, so the ${moved} item${moved === 1 ? '' : 's'} already in out must slide one slot right.`)
      }
      t(3, { list, out }, `Return ${formatValue(out)}. The slides added up to 0 + 1 + 2 + 3: they grow with n on every round.`)
    },
  },
}

// Passos do rastreio de um dos códigos acima (pelo nome).
export const traceSteps = (key) => runTrace(TRACES[key])

// Animações dos capítulos. Cada passo tem o texto, o desenho e o contador.
// `quick` marca passos curtos, que passam mais rápido.

// O(1): o computador não procura. Ele calcula o endereço (início + índice ×
// tamanho de cada caixa) e pula direto para lá; as outras caixas nem são tocadas.
// `phase`: idle (só a lista), ask (o pedido), calc (a conta), jump (o salto), found.
export function constantSteps() {
  const small = { label: 'n = 8', n: 8, size: 8, index: 7, start: 100 }
  const big = { label: 'n = 800', n: 800, size: 40, index: 799, start: 100 }
  return [
    {
      ...small,
      phase: 'idle',
      count: 0,
      text: 'An array keeps its items side by side in memory, like numbered lockers in a row. Each slot has an index (0, 1, 2…) and the same size.',
    },
    {
      ...small,
      phase: 'ask',
      count: 0,
      text: 'The code asks for list[7]. The computer does not look at slot 0, then slot 1, then slot 2… It does not search at all.',
    },
    {
      ...small,
      phase: 'calc',
      count: 0,
      text: 'It does one small calculation instead: where the array starts + index × size of a slot = 100 + 7 × 1 = 107. That is the exact address of the item.',
    },
    {
      ...small,
      phase: 'jump',
      count: 1,
      text: 'With the address in hand, it jumps straight to slot 7. Slots 0 to 6 are never opened: they are skipped, not checked.',
    },
    {
      ...small,
      phase: 'found',
      count: 1,
      text: 'One step, and the value is there. Now let us make the list 100 times bigger.',
    },
    {
      ...big,
      phase: 'ask',
      count: 0,
      text: 'Now there are 800 slots (drawn smaller) and the code asks for list[799], the very last one.',
    },
    {
      ...big,
      phase: 'calc',
      count: 0,
      text: 'Same calculation: 100 + 799 × 1 = 899. A bigger number, but still one multiplication and one addition.',
    },
    {
      ...big,
      phase: 'found',
      count: 1,
      text: 'Same single jump, 799 slots skipped. 8 items or 800 or 8 million: always 1 step. That is O(1), constant time.',
    },
  ]
}

export function linearSteps() {
  const steps = [
    {
      label: 'n = 10',
      count: 0,
      size: 10,
      open: [],
      pointer: null,
      found: null,
      hidden: true,
      text: 'Now we do not know which of the 10 boxes holds the item. The only option is to open them one by one.',
    },
  ]
  for (let i = 0; i < 10; i++) {
    steps.push({
      label: 'n = 10',
      count: i + 1,
      size: 10,
      open: Array.from({ length: i + 1 }, (_, k) => k),
      pointer: i,
      found: i === 9 ? 9 : null,
      hidden: true,
      quick: i < 9,
      text: i < 9 ? `Box ${i + 1}: empty. Move on to the next one.` : 'Box 10: found it. In the worst case it took 10 steps for 10 boxes.',
    })
  }
  steps.push({
    label: 'n = 20',
    count: 20,
    size: 20,
    open: Array.from({ length: 20 }, (_, k) => k),
    pointer: 19,
    found: 19,
    hidden: true,
    text: 'With 20 boxes it can take 20 steps. The work grows in the same proportion as n: that is O(n), linear time.',
  })
  return steps
}

export function logSteps() {
  const base = { label: 'n = 16', size: 16 }
  return [
    {
      ...base,
      count: 0,
      low: 1,
      high: 16,
      text: 'Find a hidden number between 1 and 16. The only question allowed is: is it bigger than X?',
    },
    { ...base, count: 1, low: 9, high: 16, text: 'Bigger than 8? Yes. Numbers 1 to 8 are out: one question removed half of the options.' },
    { ...base, count: 2, low: 9, high: 12, text: 'Bigger than 12? No. Numbers 13 to 16 are out.' },
    { ...base, count: 3, low: 11, high: 12, text: 'Bigger than 10? Yes. Only 11 and 12 are left.' },
    { ...base, count: 4, low: 11, high: 11, text: 'Bigger than 11? No. The number is 11.' },
    {
      ...base,
      count: 4,
      low: 11,
      high: 11,
      text: '4 questions for 16 numbers. For 1,000 numbers you would need only 10, and for 1,000,000 only 20. Halving the problem at every step is O(log n): that is how binary search works.',
    },
  ]
}

export function pairs(n) {
  const list = []
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) list.push([a, b])
  return list
}

export function quadraticSteps() {
  const six = pairs(6)
  const steps = [
    {
      label: 'n = 6',
      count: 0,
      n: 6,
      lines: 0,
      text: 'Six people meet, and each one must shake hands with every other person. Each line is a handshake: in code, one comparison between two items.',
    },
  ]
  six.forEach(([a, b], index) => {
    const last = index === six.length - 1
    steps.push({
      label: 'n = 6',
      count: index + 1,
      n: 6,
      lines: index + 1,
      quick: !last,
      text: last ? 'That makes 15 handshakes for 6 people.' : `Person ${a + 1} and person ${b + 1} shake hands.`,
    })
  })
  steps.push({
    label: 'n = 12',
    count: 66,
    n: 12,
    lines: 66,
    text: 'Double the group to 12 people and you get 66 handshakes: more than 4 times the work. Comparing every item with every other item is O(n²), quadratic time: a loop inside a loop.',
  })
  return steps
}

export function exponentialSteps() {
  const steps = [{ label: 'n = 0', count: 1, rows: 1, text: 'In the last pattern, every extra item doubles the work. With n = 0 there is 1 operation.' }]
  for (let n = 1; n <= 6; n++) {
    steps.push({ label: `n = ${n}`, count: 2 ** n, rows: n + 1, text: `n = ${n}: ${2 ** n} operations, double the row above.` })
  }
  steps.push({
    label: 'n = 6',
    count: 64,
    rows: 7,
    text: 'With n = 20 it would be 1,048,576 operations, and with n = 30 more than a billion. That is O(2ⁿ), exponential time. It shows up when code tries every possible combination.',
  })
  return steps
}

// Memória extra: três cenas. `vars` são as caixinhas de variáveis, `copy` o array
// novo e `stack` as chamadas empilhadas. `count` é a memória extra naquele momento.
export function spaceSteps() {
  const small = [3, 5, 2, 6]
  const big = [3, 5, 2, 6, 1, 4, 7, 8]
  const steps = [
    {
      scene: 'loop',
      label: 'sum(list), n = 4',
      input: small,
      vars: [],
      count: 0,
      text: 'The input list is already in memory before the function runs. Space complexity counts only the extra memory the code asks for.',
    },
    {
      scene: 'loop',
      label: 'sum(list), n = 4',
      input: small,
      vars: [['total', 0]],
      count: 1,
      text: 'sum creates one variable, total. That is one extra box.',
    },
  ]
  let total = 0
  small.forEach((x, i) => {
    total += x
    steps.push({
      scene: 'loop',
      label: 'sum(list), n = 4',
      input: small,
      vars: [
        ['total', total],
        ['i', i],
      ],
      count: 2,
      quick: i > 0,
      text: `i = ${i}: total becomes ${total}. The loop reuses the same two boxes on every round.`,
    })
  })
  steps.push({
    scene: 'loop',
    label: 'sum(list), n = 8',
    input: big,
    vars: [
      ['total', 36],
      ['i', 7],
    ],
    count: 2,
    text: 'Double the input to 8 items: still exactly 2 extra boxes. Extra memory that does not grow with n is O(1) space.',
  })
  steps.push({
    scene: 'copy',
    label: 'doubled(list), n = 4',
    input: small,
    copy: [],
    count: 0,
    text: 'Now a function that returns a new list with every item doubled. It must create a second array.',
  })
  small.forEach((x, i) => {
    steps.push({
      scene: 'copy',
      label: 'doubled(list), n = 4',
      input: small,
      copy: small.slice(0, i + 1).map((value) => value * 2),
      count: i + 1,
      quick: i < small.length - 1,
      text: `Item ${i}: ${x} × 2 = ${x * 2} goes into a new slot of the copy. Extra slots: ${i + 1}.`,
    })
  })
  steps.push({
    scene: 'copy',
    label: 'doubled(list), n = 8',
    input: big,
    copy: big.map((value) => value * 2),
    count: 8,
    text: '8 items in, 8 extra slots out. Extra memory that grows in step with n is O(n) space.',
  })
  const frames = []
  for (let n = 4; n >= 0; n--) {
    frames.push(`sumTo(${n})`)
    steps.push({
      scene: 'stack',
      label: 'sumTo(4)',
      stack: [...frames],
      count: frames.length,
      quick: n < 4 && n > 0,
      text:
        n === 4
          ? 'Recursion uses memory too. Every call that has not finished keeps a frame (its own n and where to return) on the call stack.'
          : n > 0
            ? `sumTo(${n + 1}) calls sumTo(${n}) and waits: another frame on top.`
            : 'sumTo(0) is the base case. 5 frames are stacked for n = 4: the depth grows with n, so this is O(n) space without any array.',
    })
  }
  const sums = [0, 1, 3, 6, 10]
  for (let n = 0; n <= 4; n++) {
    frames.pop()
    steps.push({
      scene: 'stack',
      label: 'sumTo(4)',
      stack: [...frames],
      count: frames.length,
      quick: n < 4,
      text:
        n < 4
          ? `sumTo(${n}) returns ${sums[n]} and its frame is freed.`
          : 'sumTo(4) returns 10 and the stack is empty again. A plain loop computes the same sum with O(1) space.',
    })
  }
  return steps
}

// Operações num array: ler, push, inserir no meio (desloca para a direita),
// remover do começo (desloca para a esquerda) e inverter no lugar com dois índices.
// `cells` vai direto para o ArrayView; `count` são os itens movidos ou escritos.
export function arraySteps() {
  const EMPTY = '·'
  const view = (values, tones = {}) =>
    values.map((value, index) => ({ value: value ?? EMPTY, tone: tones[index] ?? (value === null ? 'dim' : 'plain') }))
  const steps = []
  let slots = [10, 20, 30, 40, 50, null, null, null]
  steps.push({
    label: 'access',
    cells: view(slots),
    pointers: [],
    count: 0,
    text: 'An array is a row of slots side by side in memory. 5 are in use; the runtime also reserved some spare slots at the end.',
  })
  steps.push({
    label: 'access',
    cells: view(slots, { 3: 'active' }),
    pointers: [{ at: 3, label: 'list[3]', tone: 'pink' }],
    count: 1,
    text: 'Reading list[3]: the address is computed and the computer jumps there. 1 step, O(1).',
  })
  slots = [10, 20, 30, 40, 50, 60, null, null]
  steps.push({
    label: 'push',
    cells: view(slots, { 5: 'done' }),
    pointers: [{ at: 5, label: 'push', tone: 'emerald' }],
    count: 1,
    text: 'push(60) writes into the first spare slot at the end. Nothing else moves: O(1).',
  })
  steps.push({
    label: 'insert at 2',
    cells: view(slots, { 2: 'warn' }),
    pointers: [{ at: 2, label: 'insert 25', tone: 'amber' }],
    count: 0,
    text: 'Now insert 25 at index 2. Slots cannot stretch, so to open a gap every item from index 2 onward must move one slot to the right.',
  })
  let moves = 0
  for (let from = 5; from >= 2; from--) {
    slots[from + 1] = slots[from]
    slots[from] = null
    moves++
    steps.push({
      label: 'insert at 2',
      cells: view(slots, { [from + 1]: 'active' }),
      pointers: [{ at: from + 1, label: 'moved', tone: 'pink' }],
      count: moves,
      quick: from > 2,
      text: `Move ${slots[from + 1]} from index ${from} to index ${from + 1}. Moves so far: ${moves}.`,
    })
  }
  slots[2] = 25
  moves++
  steps.push({
    label: 'insert at 2',
    cells: view(slots, { 2: 'done' }),
    pointers: [{ at: 2, label: 'write', tone: 'emerald' }],
    count: moves,
    text: 'Write 25 into the gap. 4 moves and 1 write: the closer to the start, the more items move. Inserting in the middle is O(n).',
  })
  steps.push({
    label: 'remove at 0',
    cells: view(slots, { 0: 'bad' }),
    pointers: [{ at: 0, label: 'shift()', tone: 'pink' }],
    count: 0,
    text: 'Now remove list[0] with shift(). The hole at the front must be closed: every other item slides one slot to the left.',
  })
  slots[0] = null
  moves = 0
  for (let from = 1; from <= 6; from++) {
    slots[from - 1] = slots[from]
    slots[from] = null
    moves++
    steps.push({
      label: 'remove at 0',
      cells: view(slots, { [from - 1]: 'active' }),
      pointers: [{ at: from - 1, label: 'moved', tone: 'pink' }],
      count: moves,
      quick: from < 6,
      text: `Move ${slots[from - 1]} from index ${from} to index ${from - 1}. Moves so far: ${moves}.`,
    })
  }
  steps.push({
    label: 'remove at 0',
    cells: view(slots),
    pointers: [],
    count: moves,
    text: '6 moves to delete one item: O(n). Removing from the end with pop() would move nothing: O(1).',
  })
  const list = slots.slice(0, 6)
  const reversed = [...list]
  const tones = (left, right, done) =>
    Object.fromEntries(reversed.map((_, i) => [i, done.has(i) ? 'done' : i === left || i === right ? 'active' : 'plain']))
  const finished = new Set()
  steps.push({
    label: 'reverse in place',
    cells: view(reversed, tones(0, 5, finished)),
    pointers: [
      { at: 0, label: 'left', tone: 'sky' },
      { at: 5, label: 'right', tone: 'violet' },
    ],
    count: 0,
    text: 'Last: reverse the 6 items without a second array. left starts at the first slot, right at the last one.',
  })
  let swaps = 0
  for (let left = 0, right = 5; left < right; left++, right--) {
    ;[reversed[left], reversed[right]] = [reversed[right], reversed[left]]
    finished.add(left)
    finished.add(right)
    swaps++
    const next = left + 1 < right - 1
    steps.push({
      label: 'reverse in place',
      cells: view(reversed, tones(left + 1, right - 1, finished)),
      pointers: next
        ? [
            { at: left + 1, label: 'left', tone: 'sky' },
            { at: right - 1, label: 'right', tone: 'violet' },
          ]
        : [],
      count: swaps,
      text: next
        ? `Swap index ${left} and index ${right}, then move both indices one step toward the middle.`
        : `Swap index ${left} and index ${right}. The indices would now cross, so stop: ${swaps} swaps for 6 items, n / 2. O(n) time, O(1) extra space.`,
    })
  }
  return steps
}

// Quantas operações cada desafio do laboratório faz para uma entrada de tamanho n.
export function opsCount(trace, n) {
  switch (trace) {
    case 'lastItem':
      return 1
    case 'sum':
      return n
    case 'halvings': {
      let count = 0
      for (let value = n; value > 1; value = Math.floor(value / 2)) count++
      return count
    }
    case 'hasDuplicate':
      return (n * (n - 1)) / 2
    case 'sortThenPrint':
      return Math.round(n * Math.log2(n)) + n
    case 'fib': {
      const calls = [1, 1]
      for (let k = 2; k <= n; k++) calls[k] = calls[k - 1] + calls[k - 2] + 1
      return calls[n]
    }
    case 'reverseInPlace':
      return Math.floor(n / 2)
    case 'buildReversed':
      return (n * (n + 1)) / 2
    default:
      throw new Error(`Desafio desconhecido: ${trace}`)
  }
}

export const PRACTICE = [
  {
    trace: 'lastItem',
    title: 'Last item of a list',
    answer: 'O(1)',
    sizes: [4, 8, 16],
    hint: 'Count how many operations happen when the list doubles in size.',
    explanation: 'One access by position, whatever the size of the list.',
  },
  {
    trace: 'sum',
    title: 'Sum of a list',
    answer: 'O(n)',
    sizes: [4, 8, 16],
    hint: 'How many times does the loop run for a list of n items?',
    explanation: 'The loop visits each item exactly once.',
  },
  {
    trace: 'halvings',
    title: 'Halve until 1',
    answer: 'O(log n)',
    sizes: [4, 8, 16],
    hint: 'Look at what happens to n on every round of the loop.',
    explanation: 'n is cut in half every round, so the loop runs about log₂ n times.',
  },
  {
    trace: 'hasDuplicate',
    title: 'Find duplicates',
    answer: 'O(n²)',
    sizes: [4, 8, 16],
    hint: 'There is a loop inside another loop. How many pairs get compared?',
    explanation: 'Every pair is compared: about n·(n−1)/2 comparisons.',
  },
  {
    trace: 'sortThenPrint',
    title: 'Sort, then print',
    answer: 'O(n log n)',
    sizes: [4, 8, 16],
    hint: 'Two steps in a row: add up their costs and keep the biggest one.',
    explanation: 'Sorting costs n log n and the loop costs n. The bigger term wins.',
  },
  {
    trace: 'fib',
    title: 'Recursive Fibonacci',
    answer: 'O(2ⁿ)',
    sizes: [4, 5, 6],
    hint: 'Each call starts how many new calls?',
    explanation: 'Each call starts two more, so the number of calls grows exponentially. The usual upper bound is O(2ⁿ).',
  },
  {
    trace: 'reverseInPlace',
    title: 'Reverse an array in place',
    answer: 'O(n)',
    sizes: [4, 8, 16],
    hint: 'How many swaps happen before left and right meet?',
    explanation: 'About n / 2 swaps. Dropping the constant ½ leaves O(n).',
  },
  {
    trace: 'buildReversed',
    title: 'Reverse with unshift',
    answer: 'O(n²)',
    sizes: [4, 8, 16],
    hint: 'unshift inserts at index 0. What happens to the items already in the array?',
    explanation: 'Each unshift slides every item already in out, so the work is 1 + 2 + … + n, about n²/2.',
  },
]
