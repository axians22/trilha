import { formatValue, runTrace } from '../dsa/trace.js'

// Heap: funções puras do estudo. Um MinHeap de verdade (o JavaScript não tem
// heap pronto), a posição de cada índice no desenho, os passos das animações,
// os rastreios linha a linha e os desafios do laboratório.

export { formatValue }

// Heap mínimo guardado num array: os filhos de i ficam em 2i + 1 e 2i + 2.
// `compare` permite guardar tuplas (no merge, compara só o valor).
export class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.data = []
    this.compare = compare
  }

  size() {
    return this.data.length
  }

  peek() {
    return this.data[0]
  }

  push(value) {
    const a = this.data
    a.push(value)
    let i = a.length - 1
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (this.compare(a[parent], a[i]) <= 0) break
      ;[a[parent], a[i]] = [a[i], a[parent]]
      i = parent
    }
  }

  pop() {
    const a = this.data
    const top = a[0]
    const last = a.pop()
    if (a.length === 0) return top
    a[0] = last
    let i = 0
    for (;;) {
      const l = 2 * i + 1
      const r = 2 * i + 2
      let small = i
      if (l < a.length && this.compare(a[l], a[small]) < 0) small = l
      if (r < a.length && this.compare(a[r], a[small]) < 0) small = r
      if (small === i) break
      ;[a[i], a[small]] = [a[small], a[i]]
      i = small
    }
    return top
  }

  toArray() {
    return [...this.data]
  }
}

export function isMinHeap(a) {
  for (let i = 0; i < a.length; i++) {
    const l = 2 * i + 1
    const r = 2 * i + 2
    if ((l < a.length && a[l] < a[i]) || (r < a.length && a[r] < a[i])) return false
  }
  return true
}

export const parentOf = (i) => Math.floor((i - 1) / 2)

// 1st, 2nd, 3rd, 4th…
export const ordinal = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`

// Posição de cada índice no desenho: nível por nível, da esquerda para a direita.
export function heapLayout(count) {
  const levels = Math.max(1, Math.ceil(Math.log2(count + 1)))
  const width = 300
  const pos = []
  for (let i = 0; i < count; i++) {
    const depth = Math.floor(Math.log2(i + 1))
    const slot = i - (2 ** depth - 1)
    pos.push({ x: Math.round((width * (slot + 0.5)) / 2 ** depth), y: 22 + depth * 52 })
  }
  return { pos, width, height: 52 + (levels - 1) * 52 }
}

// Exemplos dos capítulos.
export const SHAPE = [1, 5, 2, 9, 6, 8, 3]
export const MAX_SHAPE = [9, 6, 8, 5, 1, 2, 3]
export const BEFORE_PUSH = [2, 5, 3, 9, 6, 8]
export const STREAM = [5, 1, 9, 3, 7, 8, 2]
export const KTH = { k: 3, nums: [4, 5, 8, 2], adds: [3, 5, 10, 9, 4] }
export const LISTS = [
  [1, 4, 7],
  [2, 5],
  [3, 6, 8],
]

// ---------------------------------------------------------------------------
// Rastreios linha a linha. Cada um é { input, params, code, run }.

function isMinHeapTrace(start) {
  return {
    input: `a = ${formatValue(start)}`,
    params: ['a'],
    code: [
      'function isMinHeap(a: number[]): boolean {',
      '  for (let i = 0; i < a.length; i++) {',
      '    const l = 2 * i + 1, r = 2 * i + 2; // children of i',
      '    if (l < a.length && a[l] < a[i]) return false;',
      '    if (r < a.length && a[r] < a[i]) return false;',
      '  }',
      '  return true;',
      '}',
    ],
    run(t) {
      const a = [...start]
      for (let i = 0; i < a.length; i++) {
        t(1, { a, i, 'a[i]': a[i] }, `i = ${i}: check the node ${a[i]} against its children.`)
        const l = 2 * i + 1
        const r = 2 * i + 2
        t(2, { a, i, l, r }, `Its children would be at ${l} and ${r}.${l >= a.length ? ` Both are past the end (length ${a.length}): ${a[i]} is a leaf.` : ''}`)
        const badLeft = l < a.length && a[l] < a[i]
        t(
          3,
          { a, i, l, 'a[l]': a[l] },
          l < a.length ? (badLeft ? `a[${l}] = ${a[l]} is smaller than its parent ${a[i]}: not a min-heap. Return false.` : `Left child ${a[l]} >= ${a[i]}: fine.`) : 'No left child.',
        )
        if (badLeft) return
        const badRight = r < a.length && a[r] < a[i]
        t(
          4,
          { a, i, r, 'a[r]': a[r] },
          r < a.length ? (badRight ? `a[${r}] = ${a[r]} is smaller than its parent ${a[i]}: not a min-heap. Return false.` : `Right child ${a[r]} >= ${a[i]}: fine.`) : 'No right child.',
        )
        if (badRight) return
      }
      t(6, { a }, 'Every parent is <= its children: return true.')
    },
  }
}

function pushTrace(start, value) {
  return {
    input: `heap = ${formatValue(start)}, value = ${value}`,
    params: ['heap', 'value'],
    code: [
      'function push(heap: number[], value: number): void {',
      '  heap.push(value); // first free spot',
      '  let i = heap.length - 1;',
      '  while (i > 0) {',
      '    const parent = Math.floor((i - 1) / 2);',
      '    if (heap[parent] <= heap[i]) break; // order is fine',
      '    [heap[parent], heap[i]] = [heap[i], heap[parent]];',
      '    i = parent;',
      '  }',
      '}',
    ],
    run(t) {
      const heap = [...start]
      heap.push(value)
      t(1, { heap, value }, `Put ${value} at the end of the array: the next free spot on the bottom level.`)
      let i = heap.length - 1
      t(2, { heap, i }, `i = ${i}: the index where ${value} is now.`)
      for (;;) {
        t(3, { heap, i }, i > 0 ? `i = ${i} > 0: ${heap[i]} is not the root yet.` : `i = 0: ${heap[i]} reached the root. Stop.`)
        if (i === 0) break
        const parent = Math.floor((i - 1) / 2)
        t(4, { heap, i, parent }, `parent = (${i} - 1) / 2, rounded down = ${parent}. The parent holds ${heap[parent]}.`)
        const fine = heap[parent] <= heap[i]
        t(5, { heap, i, parent, 'heap[parent]': heap[parent], 'heap[i]': heap[i] }, fine ? `${heap[parent]} <= ${heap[i]}: the order is fine. Stop.` : `${heap[parent]} > ${heap[i]}: the parent is bigger, the rule is broken.`)
        if (fine) break
        ;[heap[parent], heap[i]] = [heap[i], heap[parent]]
        t(6, { heap, i, parent }, `Swap them: heap is now ${formatValue(heap)}.`)
        i = parent
        t(7, { heap, i }, `i = ${i}: follow ${heap[i]} one level up.`)
      }
      t(9, { heap }, `Done. heap = ${formatValue(heap)}.`)
    },
  }
}

function popTrace(start) {
  return {
    input: `heap = ${formatValue(start)}`,
    params: ['heap'],
    code: [
      'function pop(heap: number[]): number {',
      '  const top = heap[0];',
      '  const last = heap.pop()!;',
      '  if (heap.length === 0) return top;',
      '  heap[0] = last; // fill the hole at the root',
      '  let i = 0;',
      '  while (true) {',
      '    const l = 2 * i + 1, r = 2 * i + 2;',
      '    let small = i;',
      '    if (l < heap.length && heap[l] < heap[small]) small = l;',
      '    if (r < heap.length && heap[r] < heap[small]) small = r;',
      '    if (small === i) break; // no child is smaller',
      '    [heap[i], heap[small]] = [heap[small], heap[i]];',
      '    i = small;',
      '  }',
      '  return top;',
      '}',
    ],
    run(t) {
      const heap = [...start]
      const top = heap[0]
      t(1, { heap, top }, `top = ${top}: the smallest value, the one we return.`)
      const last = heap.pop()
      t(2, { heap, top, last }, `Remove the last item, ${last}. The array is one shorter.`)
      t(3, { heap, top, last }, heap.length === 0 ? `The heap is empty now: return ${top}.` : `${heap.length} items are left, so the root must be refilled.`)
      if (heap.length === 0) return
      heap[0] = last
      t(4, { heap, top }, `Move ${last} into the hole at the root. The shape is fine, the order probably is not.`)
      let i = 0
      t(5, { heap, i }, 'i = 0: start sifting down from the root.')
      for (;;) {
        const l = 2 * i + 1
        const r = 2 * i + 2
        t(7, { heap, i, l, r }, `Children of index ${i} are at ${l} and ${r}.`)
        let small = i
        t(8, { heap, i, small }, `small = ${i}: assume ${heap[i]} is the smallest of the three.`)
        if (l < heap.length && heap[l] < heap[small]) small = l
        t(9, { heap, i, l, small }, l < heap.length ? (small === l ? `Left child ${heap[l]} < ${heap[i]}: small = ${l}.` : `Left child ${heap[l]} is not smaller.`) : 'No left child.')
        const before = small
        if (r < heap.length && heap[r] < heap[small]) small = r
        t(10, { heap, i, r, small }, r < heap.length ? (small === r ? `Right child ${heap[r]} < ${heap[before]}: small = ${r}.` : `Right child ${heap[r]} is not smaller.`) : 'No right child.')
        if (small === i) {
          t(11, { heap, i, small }, `small === i: ${heap[i]} is smaller than its children. Stop.`)
          break
        }
        t(11, { heap, i, small }, `small is ${small}, not ${i}: a child is smaller.`)
        ;[heap[i], heap[small]] = [heap[small], heap[i]]
        t(12, { heap, i, small }, `Swap ${heap[small]} down and ${heap[i]} up: heap is now ${formatValue(heap)}.`)
        i = small
        t(13, { heap, i }, `i = ${i}: follow ${heap[i]} one level down.`)
      }
      t(15, { heap, top }, `Return ${top}. heap = ${formatValue(heap)}.`)
    },
  }
}

// Top k maiores (devolve o heap) ou o k-ésimo maior (devolve o topo, LeetCode 215).
function topKTrace(nums, k, kth = false) {
  return {
    input: `nums = ${formatValue(nums)}, k = ${k}`,
    params: ['nums', 'k'],
    code: [
      kth ? 'function findKthLargest(nums: number[], k: number): number {' : 'function topK(nums: number[], k: number): number[] {',
      '  const heap = new MinHeap(); // smallest on top',
      '  for (const x of nums) {',
      '    heap.push(x);',
      '    if (heap.size() > k) heap.pop(); // drop the smallest',
      '  }',
      kth ? '  return heap.peek(); // smallest of the k largest' : '  return heap.toArray(); // the k largest',
      '}',
    ],
    run(t) {
      const heap = new MinHeap()
      t(1, { nums, k, heap: heap.toArray() }, `An empty min-heap. It will hold at most ${k} values: the ${k} largest seen so far.`)
      for (const x of nums) {
        heap.push(x)
        t(3, { x, k, heap: heap.toArray() }, `Push ${x}. The smallest in the heap is now ${heap.peek()}.`)
        if (heap.size() > k) {
          const dropped = heap.pop()
          t(4, { x, k, heap: heap.toArray(), dropped }, `${k + 1} values is one too many: pop the smallest, ${dropped}. It cannot be among the ${k} largest.`)
        } else {
          t(4, { x, k, heap: heap.toArray() }, `Size ${heap.size()} <= ${k}: keep everything.`)
        }
      }
      t(
        6,
        { heap: heap.toArray() },
        kth
          ? `Return heap.peek() = ${heap.peek()}: the smallest of the ${k} largest is the ${ordinal(k)} largest.`
          : `Return ${formatValue(heap.toArray())}: the ${k} largest values, in heap order.`,
      )
    },
  }
}

function kthStreamTrace({ k, nums, adds }) {
  return {
    input: `k = ${k}, nums = ${formatValue(nums)}, then ${adds.map((value) => `add(${value})`).join(', ')}`,
    params: ['k', 'nums', 'val'],
    code: [
      'class KthLargest {',
      '  heap = new MinHeap();',
      '  constructor(private k: number, nums: number[]) {',
      '    for (const x of nums) this.add(x);',
      '  }',
      '  add(val: number): number {',
      '    this.heap.push(val);',
      '    if (this.heap.size() > this.k) this.heap.pop();',
      '    return this.heap.peek(); // kth largest so far',
      '  }',
      '}',
    ],
    run(t) {
      const heap = new MinHeap()
      const answers = []
      t(1, { k, heap: heap.toArray() }, `The object keeps a min-heap that will hold the ${k} largest values seen so far.`)
      function add(val, fromConstructor) {
        heap.push(val)
        t(6, { k, val, heap: heap.toArray() }, `add(${val}): push ${val}.`)
        if (heap.size() > k) {
          const dropped = heap.pop()
          t(7, { k, val, heap: heap.toArray(), dropped }, `Size ${k + 1} > k = ${k}: pop the smallest, ${dropped}.`)
        } else {
          t(7, { k, val, heap: heap.toArray() }, `Size ${heap.size()} <= ${k}: nothing to drop.`)
        }
        const answer = heap.peek()
        if (!fromConstructor) answers.push(answer)
        t(
          8,
          { k, val, heap: heap.toArray(), answer },
          fromConstructor
            ? `Return ${answer} (the constructor ignores it).`
            : `Return the top, ${answer}: the ${ordinal(k)} largest of everything added so far. Answers: ${formatValue(answers)}.`,
        )
      }
      for (const x of nums) {
        t(3, { k, nums, x, heap: heap.toArray() }, `Constructor: add ${x} from nums.`)
        add(x, true)
      }
      for (const val of adds) add(val, false)
    },
  }
}

function mergeTrace(lists) {
  return {
    input: `lists = ${formatValue(lists)}`,
    params: ['lists'],
    code: [
      'function mergeK(lists: number[][]): number[] {',
      '  const heap = new MinHeap<number[]>((a, b) => a[0] - b[0]);',
      '  for (let i = 0; i < lists.length; i++)',
      '    heap.push([lists[i][0], i, 0]); // [value, list, index]',
      '  const out: number[] = [];',
      '  while (heap.size() > 0) {',
      '    const [val, i, j] = heap.pop()!;',
      '    out.push(val);',
      '    if (j + 1 < lists[i].length)',
      '      heap.push([lists[i][j + 1], i, j + 1]);',
      '  }',
      '  return out;',
      '}',
    ],
    run(t) {
      const heap = new MinHeap((a, b) => a[0] - b[0])
      t(1, { lists, heap: heap.toArray() }, 'A min-heap of [value, list, index] entries, ordered by value.')
      for (let i = 0; i < lists.length; i++) {
        heap.push([lists[i][0], i, 0])
        t(3, { i, heap: heap.toArray() }, `Push the first value of list ${i}: ${lists[i][0]}.`)
      }
      const out = []
      t(4, { heap: heap.toArray(), out }, `The heap holds one entry per list (${lists.length}). out starts empty.`)
      while (heap.size() > 0) {
        const [val, i, j] = heap.pop()
        t(6, { val, i, j, heap: heap.toArray(), out }, `Pop the smallest front value: ${val}, from list ${i}, position ${j}.`)
        out.push(val)
        t(7, { val, heap: heap.toArray(), out }, `Append ${val}: out = ${formatValue(out)}.`)
        const more = j + 1 < lists[i].length
        if (more) heap.push([lists[i][j + 1], i, j + 1])
        t(
          more ? 9 : 8,
          { i, j, heap: heap.toArray(), out },
          more ? `List ${i} has more: push its next value, ${lists[i][j + 1]}.` : `List ${i} is used up: nothing to push.`,
        )
      }
      t(11, { out }, `The heap is empty. Return ${formatValue(out)}.`)
    },
  }
}

export const LAB_PUSH = { heap: [1, 3, 2, 7, 4], value: 0 }
export const LAB_POP = [2, 4, 3, 8, 5]
export const LAB_KTH = { nums: [3, 2, 1, 5, 6, 4], k: 2 }
export const LAB_STREAM = { k: 2, nums: [5, 1], adds: [4, 2, 6] }
export const LAB_CHECK = [2, 3, 4, 1]

export const TRACES = {
  isMinHeap: isMinHeapTrace(SHAPE),
  push: pushTrace(BEFORE_PUSH, 1),
  pop: popTrace(SHAPE),
  topK: topKTrace(STREAM, 3),
  kthLargest: kthStreamTrace(KTH),
  mergeK: mergeTrace(LISTS),
  // Laboratório.
  pushLab: pushTrace(LAB_PUSH.heap, LAB_PUSH.value),
  popLab: popTrace(LAB_POP),
  kthLab: topKTrace(LAB_KTH.nums, LAB_KTH.k, true),
  streamLab: kthStreamTrace(LAB_STREAM),
  checkLab: isMinHeapTrace(LAB_CHECK),
  costLab: pushTrace([1, 2, 3, 4, 5, 6, 7], 0),
}

export const traceSteps = (key) => runTrace(TRACES[key])

// ---------------------------------------------------------------------------
// Passos das animações. Cada passo: text, label, heap (array), tones (índice →
// tom), edgeTones ("pai-filho" por índice → tom), pointers e listas extras.

const edgeKey = (parent, child) => `${parent}-${child}`

export function shapeSteps() {
  const base = { label: 'min-heap', heap: SHAPE, badges: 'index' }
  return [
    {
      ...base,
      badges: null,
      tones: {},
      text: 'A min-heap is a binary tree with one rule: every parent is smaller than or equal to its children. So the smallest value is always at the top. Here it is 1.',
    },
    {
      ...base,
      tones: {},
      text: 'The tree is always complete: every level is full except the last, which fills from the left. So the nodes can be numbered level by level, and that number is their index in a plain array.',
    },
    {
      ...base,
      tones: { 0: 'current', 1: 'frontier', 2: 'frontier' },
      edgeTones: { [edgeKey(0, 1)]: 'active', [edgeKey(0, 2)]: 'active' },
      pointers: [{ at: 0, label: 'i', tone: 'pink' }, { at: 1, label: '2i+1', tone: 'amber' }, { at: 2, label: '2i+2', tone: 'amber' }],
      text: 'The children of index i are at 2i + 1 and 2i + 2. For i = 0: indexes 1 and 2, values 5 and 2. Both are >= 1, so the rule holds.',
    },
    {
      ...base,
      tones: { 1: 'current', 3: 'frontier', 4: 'frontier' },
      edgeTones: { [edgeKey(1, 3)]: 'active', [edgeKey(1, 4)]: 'active' },
      pointers: [{ at: 1, label: 'i', tone: 'pink' }, { at: 3, label: '2i+1', tone: 'amber' }, { at: 4, label: '2i+2', tone: 'amber' }],
      text: 'For i = 1 (value 5): children at 3 and 4, values 9 and 6. Both >= 5.',
    },
    {
      ...base,
      tones: { 2: 'current', 5: 'frontier', 6: 'frontier' },
      edgeTones: { [edgeKey(2, 5)]: 'active', [edgeKey(2, 6)]: 'active' },
      pointers: [{ at: 2, label: 'i', tone: 'pink' }, { at: 5, label: '2i+1', tone: 'amber' }, { at: 6, label: '2i+2', tone: 'amber' }],
      text: 'For i = 2 (value 2): children at 5 and 6, values 8 and 3. Both >= 2. Indexes 3 to 6 have no children: 2 × 3 + 1 = 7 is past the end.',
    },
    {
      ...base,
      tones: { 6: 'current', 2: 'special' },
      edgeTones: { [edgeKey(2, 6)]: 'special' },
      pointers: [{ at: 6, label: 'i', tone: 'pink' }, { at: 2, label: 'parent', tone: 'violet' }],
      text: 'Going up is the same trick backwards: the parent of i is (i - 1) / 2, rounded down. For i = 6: (6 - 1) / 2 = 2.5, so 2. No pointers needed, just arithmetic.',
    },
    {
      ...base,
      tones: { 1: 'special', 2: 'special' },
      text: 'A heap is not sorted. 5 sits above 2 in the array, and siblings have no order between them. The only promise: the top is the smallest. That is enough to get the minimum in O(1).',
    },
    {
      label: 'max-heap',
      heap: MAX_SHAPE,
      badges: 'index',
      tones: { 0: 'done' },
      text: 'A max-heap flips the rule: every parent is >= its children, so the largest is on top (9 here). Same array layout, same index math.',
    },
  ]
}

// Push com sift-up: o novo valor entra no fim e sobe enquanto for menor que o pai.
export function pushSteps(start = BEFORE_PUSH, value = 1) {
  const heap = [...start]
  let swaps = 0
  const steps = []
  const snap = (extra) => steps.push({ label: `push(${value})`, heap: [...heap], badges: 'index', count: swaps, ...extra })
  snap({ tones: {}, text: `Push ${value} into the min-heap ${formatValue(start)}. The tree must stay complete, so the new value can only go to one place: the first free spot.` })
  heap.push(value)
  let i = heap.length - 1
  snap({
    tones: { [i]: 'current' },
    pointers: [{ at: i, label: 'new', tone: 'pink' }],
    text: `${value} goes to index ${i}, the end of the array (the next spot on the bottom level). The shape is right, but ${value} may be smaller than its parent.`,
  })
  while (i > 0) {
    const parent = parentOf(i)
    const fine = heap[parent] <= heap[i]
    snap({
      tones: { [i]: 'current', [parent]: 'frontier' },
      edgeTones: { [edgeKey(parent, i)]: 'active' },
      pointers: [{ at: i, label: 'i', tone: 'pink' }, { at: parent, label: 'parent', tone: 'sky' }],
      quick: false,
      text: fine
        ? `Parent of ${i} is (${i} - 1) / 2 = ${parent}, holding ${heap[parent]}. ${heap[parent]} <= ${heap[i]}: the rule holds. Stop.`
        : `Parent of ${i} is (${i} - 1) / 2 = ${parent}, holding ${heap[parent]}. ${heap[i]} < ${heap[parent]}: the child is smaller, so they swap.`,
    })
    if (fine) break
    ;[heap[parent], heap[i]] = [heap[i], heap[parent]]
    swaps++
    snap({
      tones: { [parent]: 'current', [i]: 'done' },
      edgeTones: { [edgeKey(parent, i)]: 'active' },
      pointers: [{ at: parent, label: 'i', tone: 'pink' }],
      text: `Swapped: ${value} moved up to index ${parent} and ${heap[i]} moved down to ${i}.`,
    })
    i = parent
  }
  snap({
    tones: { [i]: 'done' },
    text: `${i === 0 ? `${value} reached the root` : `${value} stopped at index ${i}`} after ${swaps} swaps. At most one swap per level, and a heap of n items has about log₂ n levels: push is O(log n).`,
  })
  return steps
}

// Pop com sift-down: tira o topo, o último vai para a raiz e desce trocando com o menor filho.
export function popSteps(start = SHAPE) {
  const heap = [...start]
  let swaps = 0
  const steps = []
  const snap = (extra) => steps.push({ label: 'pop()', heap: [...heap], badges: 'index', count: swaps, ...extra })
  const top = heap[0]
  snap({ tones: { 0: 'current' }, text: `pop() returns the smallest value, always at index 0: ${top}. The hard part is filling the hole it leaves.` })
  const last = heap.at(-1)
  snap({
    tones: { 0: 'dim', [heap.length - 1]: 'current' },
    pointers: [{ at: heap.length - 1, label: 'last', tone: 'pink' }],
    text: `Take the last item, ${last}. Removing it from the end keeps the tree complete.`,
  })
  heap.pop()
  heap[0] = last
  snap({
    tones: { 0: 'current' },
    pointers: [{ at: 0, label: 'i', tone: 'pink' }],
    text: `Put ${last} in the root. The shape is fine again, but ${last} is probably too big for the top.`,
  })
  let i = 0
  for (;;) {
    const l = 2 * i + 1
    const r = 2 * i + 2
    let small = i
    if (l < heap.length && heap[l] < heap[small]) small = l
    if (r < heap.length && heap[r] < heap[small]) small = r
    const kids = [l, r].filter((k) => k < heap.length)
    if (kids.length === 0) {
      snap({ tones: { [i]: 'done' }, pointers: [{ at: i, label: 'i', tone: 'pink' }], text: `Index ${i} has no children (${l} is past the end). Stop.` })
      break
    }
    const tones = { [i]: 'current' }
    const edgeTones = {}
    for (const k of kids) {
      tones[k] = 'frontier'
      edgeTones[edgeKey(i, k)] = 'active'
    }
    const childText = kids.map((k) => `${heap[k]} (index ${k})`).join(' and ')
    if (small === i) {
      snap({
        tones: { ...tones, [i]: 'done' },
        edgeTones,
        pointers: [{ at: i, label: 'i', tone: 'pink' }],
        text: `Children of ${heap[i]}: ${childText}. None is smaller than ${heap[i]}: the rule holds. Stop.`,
      })
      break
    }
    snap({
      tones,
      edgeTones,
      pointers: [{ at: i, label: 'i', tone: 'pink' }, { at: small, label: 'small', tone: 'sky' }],
      text: `Children of ${heap[i]}: ${childText}. The smaller child is ${heap[small]}, and it is smaller than ${heap[i]}, so they swap. Picking the smaller one keeps it valid as the new parent.`,
    })
    ;[heap[i], heap[small]] = [heap[small], heap[i]]
    swaps++
    snap({
      tones: { [i]: 'done', [small]: 'current' },
      edgeTones: { [edgeKey(i, small)]: 'active' },
      pointers: [{ at: small, label: 'i', tone: 'pink' }],
      text: `Swapped: ${heap[small]} moved down to index ${small}, ${heap[i]} moved up to ${i}.`,
    })
    i = small
  }
  snap({ tones: { 0: 'done' }, text: `pop() returned ${top} with ${swaps} swap${swaps === 1 ? '' : 's'}. The new top is ${heap[0]}. Like push, at most one swap per level: O(log n).` })
  return steps
}

// Top k maiores com um heap mínimo de tamanho k.
export function topKSteps(nums = STREAM, k = 3) {
  const heap = new MinHeap()
  const steps = []
  const snap = (at, text, extra = {}) =>
    steps.push({ label: `k = ${k}`, heap: heap.toArray(), badges: 'index', stream: nums, at, count: heap.size(), ...extra, text })
  snap(null, `Find the ${k} largest values in ${formatValue(nums)}. Keep a min-heap of at most ${k} values. Its top is the weakest of the current top ${k}: the one to kick out when someone better arrives.`)
  nums.forEach((x, index) => {
    heap.push(x)
    const where = heap.data.indexOf(x)
    snap(index, `Push ${x}.${heap.size() <= k ? ` The heap has ${heap.size()} of ${k} values.` : ''}`, { tones: { [where]: 'current' }, quick: heap.size() <= k })
    if (heap.size() > k) {
      const dropped = heap.pop()
      snap(index, `${k + 1} values is too many: pop the smallest, ${dropped}. ${dropped === x ? `${x} was never good enough.` : `${x} pushed ${dropped} out of the top ${k}.`} The top is now ${heap.peek()}.`, {
        tones: { 0: 'frontier' },
        dropped,
      })
    }
  })
  snap(null, `Done: the heap holds ${formatValue(heap.data.toSorted((a, b) => a - b))}, the ${k} largest. Each push or pop costs O(log k), so the total is O(n log k), better than sorting (O(n log n)) when k is small.`, {
    tones: Object.fromEntries(heap.data.map((_, i) => [i, 'done'])),
  })
  return steps
}

// LeetCode 703: o k-ésimo maior de um fluxo de números é o topo do heap de tamanho k.
export function kthSteps({ k, nums, adds } = KTH) {
  const heap = new MinHeap()
  const steps = []
  const answers = []
  const snap = (text, extra = {}) => steps.push({ label: `k = ${k}`, heap: heap.toArray(), badges: 'index', answers: [...answers], count: answers.length, ...extra, text })
  for (const x of nums) {
    heap.push(x)
    if (heap.size() > k) heap.pop()
  }
  snap(`KthLargest(${k}, ${formatValue(nums)}): the constructor adds each number and keeps only the ${k} largest: ${formatValue(heap.data.toSorted((a, b) => a - b))}. The top, ${heap.peek()}, is the ${ordinal(k)} largest.`, {
    tones: { 0: 'done' },
  })
  for (const val of adds) {
    heap.push(val)
    snap(`add(${val}): push ${val}.`, { tones: { [heap.data.indexOf(val)]: 'current' }, quick: true })
    let dropped = null
    if (heap.size() > k) dropped = heap.pop()
    answers.push(heap.peek())
    snap(
      dropped === val
        ? `${val} is smaller than all ${k} kept values, so it is popped right away. The answer stays ${heap.peek()}.`
        : `Pop the smallest, ${dropped}. The new top, ${heap.peek()}, is the ${ordinal(k)} largest so far: add returns ${heap.peek()}.`,
      { tones: { 0: 'done' }, dropped },
    )
  }
  snap(`The answers were ${formatValue(answers)}. Each add is O(log k), no matter how many numbers came before: the heap never grows past ${k}.`, { tones: { 0: 'done' } })
  return steps
}

// Juntar k listas ordenadas: o heap guarda só a frente de cada lista.
export function mergeSteps(lists = LISTS) {
  const heap = new MinHeap((a, b) => a[0] - b[0])
  const next = lists.map(() => 0)
  const out = []
  const steps = []
  const snap = (text, extra = {}) =>
    steps.push({ label: `k = ${lists.length}`, heap: heap.toArray(), lists, next: [...next], out: [...out], count: out.length, entries: true, ...extra, text })
  snap(`Merge ${lists.length} sorted lists into one. The smallest remaining value is always at the front of some list, so only the fronts matter. Keep the fronts in a min-heap.`)
  lists.forEach((list, i) => {
    heap.push([list[0], i, 0])
    next[i] = 1
  })
  snap(`Push the front of each list: ${lists.map((list) => list[0]).join(', ')}. The heap holds ${lists.length} entries, one per list.`, { tones: { 0: 'done' } })
  while (heap.size() > 0) {
    const [val, i, j] = heap.pop()
    out.push(val)
    const more = j + 1 < lists[i].length
    if (more) {
      heap.push([lists[i][j + 1], i, j + 1])
      next[i] = j + 2
    }
    snap(
      more
        ? `Pop ${val} (list ${i}) and append it. Then push the next value of list ${i}, ${lists[i][j + 1]}, to take its place.`
        : `Pop ${val} (list ${i}) and append it. List ${i} is used up, so the heap shrinks.`,
      { tones: more ? { [heap.data.findIndex((entry) => entry[1] === i && entry[2] === j + 1)]: 'current' } : {}, quick: out.length > 3 && out.length < 8 },
    )
  }
  snap(`Done: ${formatValue(out)}. With N values in total and k lists, each step is a push and a pop on a heap of size k: O(N log k).`)
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório: desafios de múltipla escolha.

export const CHALLENGES = [
  {
    title: 'Push 0 into a min-heap',
    trace: TRACES.pushLab,
    question: 'What is the heap array after push(0)?',
    options: ['[0, 3, 1, 7, 4, 2]', '[0, 1, 2, 3, 4, 7]', '[1, 3, 2, 7, 4, 0]', '[0, 3, 2, 7, 4, 1]'],
    answer: '[0, 3, 1, 7, 4, 2]',
    hint: 'Follow 0 up: index 5, then its parent 2, then the root.',
    explanation: '0 starts at index 5, swaps with 2 (index 2) and then with 1 (index 0). The rest of the array does not move.',
  },
  {
    title: 'Pop from a min-heap',
    trace: TRACES.popLab,
    question: 'What is the heap array after pop()?',
    options: ['[3, 4, 5, 8]', '[4, 3, 5, 8]', '[3, 4, 8, 5]', '[5, 4, 3, 8]'],
    answer: '[3, 4, 5, 8]',
    hint: 'The last item goes to the root and swaps with the smaller child.',
    explanation: '5 moves to the root, its children are 4 and 3, so it swaps with 3 and stops at a leaf.',
  },
  {
    title: 'Kth largest in an array',
    trace: TRACES.kthLab,
    question: 'What does findKthLargest return (LeetCode 215)?',
    options: ['4', '5', '6', '2'],
    answer: '5',
    hint: 'The heap ends with the 2 largest values. Which one is on top?',
    explanation: 'the heap keeps 5 and 6; the top of a min-heap is the smaller one, 5, the 2nd largest.',
  },
  {
    title: 'Kth largest in a stream',
    trace: TRACES.streamLab,
    question: 'What does the last add(6) return?',
    options: ['4', '5', '6', '2'],
    answer: '5',
    hint: 'After add(6), the heap holds the 2 largest of 5, 1, 4, 2, 6.',
    explanation: 'the two largest are 5 and 6, and the top of the min-heap is 5.',
  },
  {
    title: 'Is it a min-heap?',
    trace: TRACES.checkLab,
    question: 'At which index i does isMinHeap return false?',
    options: ['0', '1', '2', 'it returns true'],
    answer: '1',
    hint: 'The children of i = 1 are at 3 and 4.',
    explanation: 'at i = 1 the value is 3, and its left child at index 3 is 1, which is smaller.',
  },
  {
    title: 'Cost of push',
    trace: TRACES.costLab,
    question: 'With n items in the heap, how much work does push do in the worst case?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 'O(log n)',
    hint: 'Count the swaps: 0 climbs from the bottom level to the root.',
    explanation: 'one swap per level at most, and a complete tree with n nodes has about log₂ n levels (here 3 swaps for 8 items).',
  },
]
