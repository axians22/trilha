import { formatValue, runTrace } from '../dsa/trace.js'

// Linked List: funções puras do estudo. Os rastreios linha a linha, os passos de
// cada animação e os desafios do laboratório saem daqui.

export { formatValue }

// Monta uma lista { val, next } a partir de um array. `cycleTo`: posição para onde
// o último nó aponta (cria um ciclo).
export function buildList(values, cycleTo = null) {
  const nodes = values.map((val) => ({ val, next: null }))
  nodes.forEach((node, index) => {
    node.next = nodes[index + 1] ?? null
  })
  if (cycleTo !== null && nodes.length) nodes.at(-1).next = nodes[cycleTo]
  return nodes[0] ?? null
}

// A lista como array, para mostrar no painel. Para num nó repetido (ciclo).
export function toArray(head) {
  const out = []
  const seen = new Set()
  for (let node = head; node && !seen.has(node); node = node.next) {
    seen.add(node)
    out.push(node.val)
  }
  return out
}

// Valor de um ponteiro no painel: `curr.val` quando aponta para um nó, ou `curr: null`.
const at = (name, node) => (node ? { [`${name}.val`]: node.val } : { [name]: null })

const GET_AT_CODE = [
  'function getAt(head: ListNode | null, index: number): number {',
  '  let curr = head;',
  '  let i = 0;',
  '  while (curr !== null && i < index) {',
  '    curr = curr.next; // one hop',
  '    i++;',
  '  }',
  '  return curr === null ? -1 : curr.val;',
  '}',
]

// Acesso por posição: é preciso andar nó por nó.
export function getAtTrace(values, index) {
  return {
    input: `head = ${values.join(' → ')} → null, index = ${index}`,
    params: ['head', 'index'],
    code: GET_AT_CODE,
    run(t) {
      const head = buildList(values)
      const list = toArray(head)
      t(0, { head: list, index }, `The function receives the head of ${values.join(' → ')} and index ${index}.`)
      let curr = head
      t(1, { head: list, index, ...at('curr', curr) }, `curr starts at the head, the node ${curr.val}.`)
      let i = 0
      t(2, { head: list, index, ...at('curr', curr), i }, 'i = 0: curr is at position 0.')
      for (;;) {
        const keepGoing = curr !== null && i < index
        t(
          3,
          { head: list, index, ...at('curr', curr), i },
          keepGoing ? `i = ${i} < ${index}: not there yet, take another hop.` : `i = ${i}: arrived at position ${index}.`,
        )
        if (!keepGoing) break
        const from = curr.val
        curr = curr.next
        t(4, { head: list, index, ...at('curr', curr), i }, `Follow next: from ${from} to ${curr ? curr.val : 'null'}. There is no shortcut.`)
        i++
        t(5, { head: list, index, ...at('curr', curr), i }, `i = ${i}.`)
      }
      const result = curr === null ? -1 : curr.val
      t(7, { head: list, index, ...at('curr', curr), i }, `Return ${result}. It took ${index} hop(s) to reach position ${index}.`)
      return result
    },
  }
}

const REVERSE_CODE = [
  'function reverseList(head: ListNode | null): ListNode | null {',
  '  let prev: ListNode | null = null;',
  '  let curr = head;',
  '  while (curr !== null) {',
  '    const next = curr.next; // save the rest of the list',
  '    curr.next = prev; // turn the arrow around',
  '    prev = curr;',
  '    curr = next;',
  '  }',
  '  return prev; // the old tail is the new head',
  '}',
]

// Inverte a lista (LeetCode 206). No painel, prev e curr aparecem como listas.
export function reverseTrace(values) {
  return {
    input: `head = ${values.join(' → ')} → null`,
    params: ['head'],
    code: REVERSE_CODE,
    run(t) {
      const head = buildList(values)
      t(0, { head: toArray(head) }, `The function receives the head of ${values.join(' → ')}.`)
      let prev = null
      t(1, { prev: toArray(prev) }, 'prev starts as null: the reversed part is empty.')
      let curr = head
      t(2, { prev: toArray(prev), curr: toArray(curr) }, `curr starts at the head (${curr.val}): the part still to reverse.`)
      for (;;) {
        const state = () => ({ prev: toArray(prev), curr: toArray(curr) })
        t(3, state(), curr !== null ? `curr is the node ${curr.val}, not null: keep going.` : 'curr is null: every node was reversed.')
        if (curr === null) break
        const next = curr.next
        t(4, { ...state(), next: toArray(next) }, `Save next = ${next ? `the node ${next.val}` : 'null'} before the arrow changes, or the rest is lost.`)
        curr.next = prev
        t(5, { ...state(), next: toArray(next) }, `curr.next = prev: the node ${curr.val} now points back to ${prev ? prev.val : 'null'}.`)
        prev = curr
        t(6, { ...state(), next: toArray(next) }, `prev moves to ${prev.val}. The reversed part is ${formatValue(toArray(prev))}.`)
        curr = next
        t(7, { ...state(), next: toArray(next) }, curr ? `curr moves to ${curr.val}.` : 'curr moves to null.')
      }
      t(9, { prev: toArray(prev) }, `Return prev, the node ${prev.val}: the list is now ${toArray(prev).join(' → ')}.`)
      return toArray(prev)
    },
  }
}

const MIDDLE_CODE = [
  'function middleNode(head: ListNode): ListNode {',
  '  let slow = head;',
  '  let fast = head;',
  '  while (fast !== null && fast.next !== null) {',
  '    slow = slow.next; // one hop',
  '    fast = fast.next.next; // two hops',
  '  }',
  '  return slow;',
  '}',
]

// Meio da lista com dois ponteiros (LeetCode 876).
export function middleTrace(values) {
  return {
    input: `head = ${values.join(' → ')} → null`,
    params: ['head'],
    code: MIDDLE_CODE,
    run(t) {
      const head = buildList(values)
      const list = toArray(head)
      t(0, { head: list }, `The function receives the head of ${values.join(' → ')}.`)
      let slow = head
      t(1, { head: list, ...at('slow', slow) }, `slow starts at ${slow.val}.`)
      let fast = head
      t(2, { head: list, ...at('slow', slow), ...at('fast', fast) }, `fast starts at ${fast.val} too.`)
      for (;;) {
        const state = () => ({ head: list, ...at('slow', slow), ...at('fast', fast) })
        const keepGoing = fast !== null && fast.next !== null
        t(
          3,
          state(),
          keepGoing
            ? `fast can still take two hops (it is at ${fast.val}): keep going.`
            : fast === null
              ? 'fast ran off the end (null): stop.'
              : `fast is at ${fast.val}, the last node: it cannot take two more hops. Stop.`,
        )
        if (!keepGoing) break
        slow = slow.next
        t(4, state(), `slow takes one hop to ${slow.val}.`)
        fast = fast.next.next
        t(5, state(), fast ? `fast takes two hops to ${fast.val}.` : 'fast takes two hops and falls off the end: null.')
      }
      t(7, { head: list, ...at('slow', slow) }, `Return slow, the node ${slow.val}. fast went twice as far, so slow is halfway.`)
      return slow.val
    },
  }
}

const CYCLE_CODE = [
  'function hasCycle(head: ListNode | null): boolean {',
  '  let slow = head;',
  '  let fast = head;',
  '  while (fast !== null && fast.next !== null) {',
  '    slow = slow.next; // tortoise: one hop',
  '    fast = fast.next.next; // hare: two hops',
  '    if (slow === fast) return true; // they met',
  '  }',
  '  return false; // fast reached the end',
  '}',
]

// Floyd: lebre e tartaruga. `cycleTo`: para onde o último nó aponta (ou null).
export function cycleTrace(values, cycleTo) {
  const tail = cycleTo === null ? 'null' : `back to ${values[cycleTo]}`
  return {
    input: `head = ${values.join(' → ')} → ${tail}`,
    params: ['head'],
    code: CYCLE_CODE,
    run(t) {
      const head = buildList(values, cycleTo)
      const list = toArray(head)
      t(
        0,
        { head: list },
        cycleTo === null
          ? `The list ${values.join(' → ')} ends in null.`
          : `The list ${values.join(' → ')}, and ${values.at(-1)}.next points back to ${values[cycleTo]}.`,
      )
      let slow = head
      t(1, { head: list, ...at('slow', slow) }, `slow (the tortoise) starts at ${slow.val}.`)
      let fast = head
      t(2, { head: list, ...at('slow', slow), ...at('fast', fast) }, `fast (the hare) starts at ${fast.val}.`)
      for (;;) {
        const state = () => ({ head: list, ...at('slow', slow), ...at('fast', fast) })
        const keepGoing = fast !== null && fast.next !== null
        t(3, state(), keepGoing ? 'fast can take two more hops: keep going.' : 'fast reached the end of the list.')
        if (!keepGoing) break
        slow = slow.next
        t(4, state(), `slow hops to ${slow.val}.`)
        fast = fast.next.next
        t(5, state(), fast ? `fast hops twice, to ${fast.val}.` : 'fast hops twice and falls off the end: null.')
        const met = slow === fast
        t(6, state(), met ? `slow and fast are both on ${slow.val}: they met. Return true.` : `slow is on ${slow.val}, fast on ${fast ? fast.val : 'null'}: not the same node.`)
        if (met) return true
      }
      t(8, { head: list, ...at('fast', fast) }, 'A list with an end has no cycle. Return false.')
      return false
    },
  }
}

export const TRACES = {
  getAt: getAtTrace([10, 20, 30, 40], 2),
  reverse: reverseTrace([1, 2, 3, 4]),
  middle: middleTrace([1, 2, 3, 4, 5]),
  cycle: cycleTrace([1, 2, 3, 4, 5, 6], 2),
}

export const traceSteps = (trace) => runTrace(trace)
export const traceResult = (trace) => trace.run(() => {})

// Animações. A figura desenha "casas": [null à esquerda, nós..., null à direita].
// gaps[k] é a seta entre a casa k e a casa k + 1: 'right', 'left' ou 'none'.
// pointers: [{ at: casa, label, tone }].

// Inserir na frente: o array empurra todo mundo; a lista troca dois ponteiros.
// Depois, ler a posição 2: o array pula direto; a lista anda nó por nó.
export function frontSteps() {
  const steps = []
  const listOld = { nodes: [3, 5, 8], gaps: ['none', 'right', 'right', 'right'], rightNull: true }
  const listNew = { nodes: [1, 3, 5, 8], gaps: ['none', 'none', 'right', 'right', 'right'], rightNull: true }
  const linked = { ...listNew, gaps: ['none', 'right', 'right', 'right', 'right'] }
  const push = (extra) => steps.push({ arrayMoves: 0, listWrites: 0, ...extra })

  push({
    label: 'start',
    array: { cells: [3, 5, 8, ''] },
    list: { ...listOld, pointers: [{ at: 1, label: 'head', tone: 'sky' }] },
    text: 'Both hold 3, 5, 8. The array keeps them side by side; the list keeps separate nodes, each pointing to the next one. Goal: put 1 at the front.',
  })
  const shifts = [
    { cells: [3, 5, '', 8], moved: 3, text: 'Array: position 0 is taken, so everything must slide right. Start from the end: 8 moves to position 3.' },
    { cells: [3, '', 5, 8], moved: 2, text: '5 moves to position 2.' },
    { cells: ['', 3, 5, 8], moved: 1, text: '3 moves to position 1. Position 0 is finally free.' },
  ]
  shifts.forEach((shift, index) => {
    push({
      label: 'array: insert at front',
      focus: 'array',
      arrayMoves: index + 1,
      array: { cells: shift.cells, active: shift.moved },
      list: { ...listOld, pointers: [{ at: 1, label: 'head', tone: 'sky' }] },
      text: shift.text,
    })
  })
  push({
    label: 'array: insert at front',
    focus: 'array',
    arrayMoves: 4,
    array: { cells: [1, 3, 5, 8], active: 0 },
    list: { ...listOld, pointers: [{ at: 1, label: 'head', tone: 'sky' }] },
    text: 'Write 1 at position 0. 3 moves plus 1 write: every item had to move. With n items, that is O(n).',
  })
  const arrayDone = { cells: [1, 3, 5, 8] }
  push({
    label: 'list: insert at front',
    focus: 'list',
    arrayMoves: 4,
    array: arrayDone,
    list: { ...listNew, active: 1, pointers: [{ at: 2, label: 'head', tone: 'sky' }] },
    text: 'List: create a new node holding 1. It is not connected to anything yet.',
  })
  push({
    label: 'list: insert at front',
    focus: 'list',
    arrayMoves: 4,
    listWrites: 1,
    array: arrayDone,
    list: { ...linked, active: 1, pointers: [{ at: 2, label: 'head', tone: 'sky' }] },
    text: 'node.next = head: the new node points to 3. Nodes 3, 5 and 8 do not move at all.',
  })
  push({
    label: 'list: insert at front',
    focus: 'list',
    arrayMoves: 4,
    listWrites: 2,
    array: arrayDone,
    list: { ...linked, active: 1, pointers: [{ at: 1, label: 'head', tone: 'sky' }] },
    text: 'head = node: done with 2 pointer writes. 3 nodes or 3 million, still 2 writes: O(1).',
  })
  push({
    label: 'read position 2',
    focus: 'array',
    arrayMoves: 4,
    listWrites: 2,
    array: { cells: [1, 3, 5, 8], found: 2 },
    list: { ...linked, pointers: [{ at: 1, label: 'head', tone: 'sky' }] },
    text: 'Now read position 2. The array computes the address and jumps straight there: 5, in one step.',
  })
  for (let hop = 0; hop <= 2; hop++) {
    push({
      label: 'read position 2',
      focus: 'list',
      arrayMoves: 4,
      listWrites: 2,
      hops: hop,
      array: { cells: [1, 3, 5, 8], found: 2 },
      list: {
        ...linked,
        active: hop + 1,
        found: hop === 2 ? 3 : undefined,
        pointers: [
          { at: 1, label: 'head', tone: 'sky' },
          { at: hop + 1, label: 'curr', tone: 'pink' },
        ],
      },
      text:
        hop === 0
          ? 'The list has no addresses by position. It starts at head, position 0.'
          : hop === 1
            ? 'Follow next: 1 hop, position 1.'
            : 'Follow next again: 2 hops, position 2, value 5. Reaching position k takes k hops: O(n).',
    })
  }
  return steps
}

// Inversão de 1 → 2 → 3 → 4: as setas viram uma a uma.
export function reverseSteps(values = [1, 2, 3, 4]) {
  const n = values.length
  // gaps[k] liga a casa k (0 = null da esquerda) à casa k + 1.
  const gaps = ['none', ...values.map(() => 'right')]
  const steps = []
  let prev = 0
  let curr = 1
  let next = null
  let flipped = 0
  const snap = (extra) => {
    const pointers = [
      { at: prev, label: 'prev', tone: 'violet' },
      { at: curr, label: 'curr', tone: 'pink' },
    ]
    if (next !== null) pointers.push({ at: next, label: 'next', tone: 'amber' })
    steps.push({ nodes: values, gaps: [...gaps], leftNull: true, rightNull: true, pointers, flipped, ...extra })
  }
  snap({
    label: 'start',
    active: curr,
    text: `The list ${values.join(' → ')} → null. prev starts at null (left) and curr at the head. Goal: make every arrow point the other way.`,
  })
  while (curr <= n) {
    next = curr + 1
    snap({
      label: `node ${values[curr - 1]}`,
      active: curr,
      text: `Save next = ${next <= n ? values[next - 1] : 'null'}. Once the arrow of ${values[curr - 1]} turns, this is the only way to reach the rest.`,
    })
    gaps[curr] = 'none'
    gaps[curr - 1] = 'left'
    flipped++
    snap({
      label: `node ${values[curr - 1]}`,
      active: curr,
      text: `curr.next = prev: ${values[curr - 1]} now points back to ${prev === 0 ? 'null' : values[prev - 1]}.`,
    })
    prev = curr
    curr = next
    snap({
      label: `node ${values[prev - 1]}`,
      active: prev,
      quick: false,
      text: `prev = curr, curr = next: both step forward. The reversed part is ${values.slice(0, prev).toReversed().join(' → ')}.`,
    })
    next = null
  }
  snap({
    label: 'done',
    active: prev,
    newHead: true,
    text: `curr is null: stop. Return prev, the node ${values[n - 1]}: ${values.toReversed().join(' → ')} → null. ${flipped} arrows turned, one pass, O(n) time and O(1) extra space.`,
  })
  return steps
}

// Meio com lento e rápido em 1 → 2 → 3 → 4 → 5.
export function middleSteps(values = [1, 2, 3, 4, 5]) {
  const n = values.length
  const gaps = ['none', ...values.map(() => 'right')]
  const steps = []
  let slow = 1
  let fast = 1
  let rounds = 0
  const snap = (extra) =>
    steps.push({
      nodes: values,
      gaps,
      rightNull: true,
      rounds,
      pointers: [
        { at: slow, label: 'slow', tone: 'sky' },
        { at: fast, label: 'fast', tone: 'pink' },
      ],
      ...extra,
    })
  snap({ label: 'start', text: 'Both pointers start at the head. slow takes 1 hop per round, fast takes 2.' })
  while (fast <= n && fast + 1 <= n) {
    rounds++
    slow += 1
    fast += 2
    snap({
      label: `round ${rounds}`,
      text: `Round ${rounds}: slow hops to ${values[slow - 1]}, fast hops twice to ${fast <= n ? values[fast - 1] : 'null'}.`,
    })
  }
  snap({
    label: 'stop',
    found: slow,
    text: `fast is on the last node and cannot take two more hops. After ${rounds} rounds slow is on ${values[slow - 1]}, the middle: fast covered twice the distance, so slow covered half. One pass, O(1) space.`,
  })
  return steps
}

// Floyd em 1 → 2 → 3 → 4 → 5 → 6 → (volta para 3).
export function cycleSteps(values = [1, 2, 3, 4, 5, 6], cycleTo = 2) {
  const n = values.length
  const nextOf = (index) => (index === n - 1 ? cycleTo : index + 1)
  const steps = []
  let slow = 0
  let fast = 0
  let rounds = 0
  const snap = (extra) => steps.push({ nodes: values, cycleTo, slow, fast, rounds, ...extra })
  snap({
    label: 'start',
    text: `${values.at(-1)}.next points back to ${values[cycleTo]}, so the list never ends. slow and fast start at the head.`,
  })
  for (;;) {
    rounds++
    slow = nextOf(slow)
    fast = nextOf(nextOf(fast))
    const met = slow === fast
    snap({
      label: `round ${rounds}`,
      met,
      text: met
        ? `Round ${rounds}: slow moves to ${values[slow]} and fast also lands on ${values[fast]}. They met after ${rounds} rounds: there is a cycle.`
        : `Round ${rounds}: slow moves to ${values[slow]}, fast to ${values[fast]}.${fast < slow ? ' fast went around the loop and is now behind slow.' : ''}`,
    })
    if (met) break
  }
  snap({
    label: 'why',
    met: true,
    text: 'Inside the loop, fast gains 1 node on slow every round, so the gap closes one step at a time: they must meet. Without a cycle, fast would just reach null.',
  })
  return steps
}

// Desafios do laboratório.
export const CHALLENGES = [
  {
    title: 'Reverse a short list',
    trace: reverseTrace([5, 6, 7]),
    question: 'What list does reverseList return?',
    options: ['[5, 6, 7]', '[7, 6, 5]', '[7]', '[6, 5, 7]'],
    answer: '[7, 6, 5]',
    hint: 'Watch prev grow at the front, one node per round.',
    explanation: 'Each round moves one node to the front of prev. After 3 rounds prev is 7 → 6 → 5.',
  },
  {
    title: 'Middle of an even list',
    trace: middleTrace([1, 2, 3, 4, 5, 6]),
    question: 'What is the value of the node middleNode returns?',
    options: ['3', '4', '5', '6'],
    answer: '4',
    hint: 'Watch where fast stops: it falls off the end this time.',
    explanation: 'With 6 nodes there are two middles, 3 and 4. This loop stops when fast becomes null, which leaves slow on the second one, 4.',
  },
  {
    title: 'A list with an end',
    trace: cycleTrace([1, 2, 3, 4], null),
    question: 'What does hasCycle return?',
    options: ['true', 'false'],
    answer: 'false',
    hint: 'Does fast ever land on the same node as slow?',
    explanation: 'fast reaches the end (null) before meeting slow. A list that ends cannot have a cycle.',
  },
  {
    title: 'Walking to a position',
    trace: getAtTrace([4, 8, 15, 16, 23], 3),
    question: 'How many times does curr = curr.next run?',
    options: ['1', '3', '4', '5'],
    answer: '3',
    hint: 'Count the hops from position 0 to position 3.',
    explanation: 'Position 3 is 3 hops from the head. Reading position k costs k hops, which is why access by index is O(n).',
  },
  {
    title: 'Memory of Floyd',
    trace: cycleTrace([1, 2, 3, 4, 5], 1),
    question: 'How much extra memory does hasCycle use?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    answer: 'O(1)',
    hint: 'Count the variables. Does anything grow with the list?',
    explanation: 'Only two pointers, whatever the size of the list. Storing every visited node in a set would also work, but costs O(n) memory.',
  },
]
