import { formatValue, runTrace } from '../dsa/trace.js'

// Hash Map e Set: funções puras do estudo. Os rastreios linha a linha, os passos
// de cada animação e os desafios do laboratório saem daqui; os componentes só
// desenham o resultado.

export { formatValue }

// Um Map vira lista de pares [chave, valor] para aparecer em casinhas no rastreio.
const pairs = (map) => [...map].map(([key, value]) => [key, value])

// Função de hash do estudo: soma dos códigos das letras, resto pelo número de baldes.
export function hashOf(key, size) {
  let sum = 0
  for (const ch of key) sum += ch.charCodeAt(0)
  return sum % size
}

const codesOf = (key) => [...key].map((ch) => ch.charCodeAt(0))

// ---------------------------------------------------------------------------
// Rastreios (fábricas para poder usar o mesmo código com outras entradas no lab).

function bucketOfTrace(key, size) {
  return {
    input: `key = "${key}", size = ${size}`,
    params: ['key', 'size'],
    code: [
      'function bucketOf(key: string, size: number): number {',
      '  let sum = 0;',
      '  for (const ch of key) sum += ch.charCodeAt(0);',
      '  return sum % size;',
      '}',
    ],
    run(t) {
      t(0, { key, size }, `The function receives the key "${key}" and the number of buckets, ${size}.`)
      let sum = 0
      t(1, { key, size, sum }, 'sum starts at 0.')
      for (const ch of key) {
        const before = sum
        sum += ch.charCodeAt(0)
        t(2, { key, size, ch, sum }, `ch = "${ch}", its code is ${ch.charCodeAt(0)}: sum goes from ${before} to ${sum}.`)
      }
      t(3, { key, size, sum }, `${sum} % ${size} = ${sum % size}. The key "${key}" always lands in bucket ${sum % size}.`)
    },
  }
}

function getTrace(buckets, key) {
  return {
    input: `buckets = ${formatValue(buckets)}, key = "${key}"`,
    params: ['buckets', 'key'],
    code: [
      'function get(buckets: [string, number][][], key: string) {',
      '  const index = bucketOf(key, buckets.length);',
      '  for (const [k, v] of buckets[index]) {',
      '    if (k === key) return v;',
      '  }',
      '  return undefined;',
      '}',
    ],
    run(t) {
      t(0, { buckets, key }, `The function receives the ${buckets.length} buckets and the key "${key}".`)
      const index = hashOf(key, buckets.length)
      const bucket = buckets[index]
      t(1, { key, index, bucket }, `bucketOf("${key}", ${buckets.length}) = ${index}. Jump straight to bucket ${index}; the other buckets are never read.`)
      for (const [k, v] of bucket) {
        t(2, { key, index, bucket, k, v }, `Bucket ${index} holds the pair "${k}" → ${v}.`)
        const same = k === key
        t(3, { key, index, k, v }, same ? `"${k}" is the key we want: return ${v}.` : `"${k}" is not "${key}" (a collision), so look at the next pair.`)
        if (same) return
      }
      t(5, { key, index }, `Bucket ${index} has no "${key}": return undefined.`)
    },
  }
}

function countWordsTrace(words) {
  return {
    input: `words = ${formatValue(words)}`,
    params: ['words'],
    code: [
      'function countWords(words: string[]) {',
      '  const counts = new Map<string, number>();',
      '  for (const word of words) {',
      '    const before = counts.get(word) ?? 0;',
      '    counts.set(word, before + 1);',
      '  }',
      '  return counts;',
      '}',
    ],
    run(t) {
      t(0, { words }, `The function receives a list of ${words.length} words.`)
      const counts = new Map()
      t(1, { words, counts: pairs(counts) }, 'counts starts as an empty map: word → how many times it was seen.')
      for (const word of words) {
        t(2, { word, counts: pairs(counts) }, `word = "${word}".`)
        const before = counts.get(word) ?? 0
        t(
          3,
          { word, before, counts: pairs(counts) },
          before === 0 ? `"${word}" is not in the map yet, so before = 0.` : `"${word}" is already in the map with ${before}.`,
        )
        counts.set(word, before + 1)
        t(4, { word, counts: pairs(counts) }, `Store "${word}" → ${before + 1}. One lookup and one write, both O(1) on average.`)
      }
      t(6, { counts: pairs(counts) }, `Return the map: ${[...counts].map(([k, v]) => `"${k}" ${v}`).join(', ')}.`)
    },
  }
}

function countCharsTrace(text) {
  return {
    input: `text = "${text}"`,
    params: ['text'],
    code: [
      'function countChars(text: string) {',
      '  const counts = new Map<string, number>();',
      '  for (const ch of text) {',
      '    counts.set(ch, (counts.get(ch) ?? 0) + 1);',
      '  }',
      '  return counts;',
      '}',
    ],
    run(t) {
      t(0, { text }, `The function receives the text "${text}".`)
      const counts = new Map()
      t(1, { text, counts: pairs(counts) }, 'counts starts empty.')
      for (const ch of text) {
        t(2, { ch, counts: pairs(counts) }, `ch = "${ch}".`)
        counts.set(ch, (counts.get(ch) ?? 0) + 1)
        t(3, { ch, counts: pairs(counts) }, `"${ch}" now has count ${counts.get(ch)}.`)
      }
      t(5, { counts: pairs(counts) }, `Return the map: ${[...counts].map(([k, v]) => `"${k}" ${v}`).join(', ')}.`)
    },
  }
}

function hasDuplicateTrace(nums) {
  return {
    input: `nums = ${formatValue(nums)}`,
    params: ['nums'],
    code: [
      'function hasDuplicate(nums: number[]): boolean {',
      '  const seen = new Set<number>();',
      '  for (const x of nums) {',
      '    if (seen.has(x)) return true;',
      '    seen.add(x);',
      '  }',
      '  return false;',
      '}',
    ],
    run(t) {
      t(0, { nums }, `The function receives a list of ${nums.length} numbers.`)
      const seen = new Set()
      t(1, { nums, seen }, 'seen starts as an empty set: the numbers already visited.')
      for (const x of nums) {
        t(2, { x, seen }, `x = ${x}.`)
        const found = seen.has(x)
        t(3, { x, seen }, found ? `${x} is already in seen: it is a duplicate. Return true.` : `Is ${x} in seen? No, a single O(1) check.`)
        if (found) return
        seen.add(x)
        t(4, { x, seen }, `Add ${x} to seen.`)
      }
      t(6, { seen }, 'Every number was new: return false.')
    },
  }
}

function firstRepeatTrace(text) {
  return {
    input: `text = "${text}"`,
    params: ['text'],
    code: [
      'function firstRepeat(text: string): string | null {',
      '  const seen = new Set<string>();',
      '  for (const ch of text) {',
      '    if (seen.has(ch)) return ch;',
      '    seen.add(ch);',
      '  }',
      '  return null;',
      '}',
    ],
    run(t) {
      t(0, { text }, `The function receives the text "${text}".`)
      const seen = new Set()
      t(1, { text, seen }, 'seen starts empty.')
      for (const ch of text) {
        t(2, { ch, seen }, `ch = "${ch}".`)
        const found = seen.has(ch)
        t(3, { ch, seen }, found ? `"${ch}" was seen before: return "${ch}".` : `"${ch}" is new.`)
        if (found) return
        seen.add(ch)
        t(4, { ch, seen }, `Add "${ch}" to seen.`)
      }
      t(6, { seen }, 'No letter repeats: return null.')
    },
  }
}

// Two Sum (LeetCode 1): para cada número, procura no mapa o que falta para o alvo.
export function twoSum(nums, target) {
  const seen = new Map()
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) return [seen.get(need), i]
    seen.set(nums[i], i)
  }
  return []
}

function twoSumTrace(nums, target) {
  return {
    input: `nums = ${formatValue(nums)}, target = ${target}`,
    params: ['nums', 'target'],
    code: [
      'function twoSum(nums: number[], target: number) {',
      '  const seen = new Map<number, number>(); // value -> index',
      '  for (let i = 0; i < nums.length; i++) {',
      '    const need = target - nums[i];',
      '    if (seen.has(need)) return [seen.get(need)!, i];',
      '    seen.set(nums[i], i);',
      '  }',
      '  return [];',
      '}',
    ],
    run(t) {
      t(0, { nums, target }, `The function receives the list and the target ${target}.`)
      const seen = new Map()
      t(1, { nums, target, seen: pairs(seen) }, 'seen starts empty. It will map each value already visited to its index.')
      for (let i = 0; i < nums.length; i++) {
        t(2, { target, i, 'nums[i]': nums[i], seen: pairs(seen) }, `i = ${i}, nums[${i}] = ${nums[i]}.`)
        const need = target - nums[i]
        t(3, { target, i, need, seen: pairs(seen) }, `need = ${target} - ${nums[i]} = ${need}: the partner that would complete the target.`)
        if (seen.has(need)) {
          t(4, { i, need, seen: pairs(seen) }, `${need} is in seen at index ${seen.get(need)}. Return [${seen.get(need)}, ${i}]: ${need} + ${nums[i]} = ${target}.`)
          return
        }
        t(4, { i, need, seen: pairs(seen) }, `Is ${need} in seen? No.`)
        seen.set(nums[i], i)
        t(5, { i, seen: pairs(seen) }, `Remember ${nums[i]} → ${i}, in case a later number needs it.`)
      }
      t(7, { seen: pairs(seen) }, 'No pair adds up to the target: return [].')
    },
  }
}

function twoSumBruteTrace(nums, target) {
  return {
    input: `nums = ${formatValue(nums)}, target = ${target}`,
    params: ['nums', 'target'],
    code: [
      'function twoSumBrute(nums: number[], target: number) {',
      '  for (let i = 0; i < nums.length; i++) {',
      '    for (let j = i + 1; j < nums.length; j++) {',
      '      if (nums[i] + nums[j] === target) return [i, j];',
      '    }',
      '  }',
      '  return [];',
      '}',
    ],
    run(t) {
      t(0, { nums, target }, `The function receives the list and the target ${target}.`)
      let checks = 0
      for (let i = 0; i < nums.length; i++) {
        t(1, { target, i, checks }, `Outer loop: i = ${i} (value ${nums[i]}).`)
        for (let j = i + 1; j < nums.length; j++) {
          checks++
          const sum = nums[i] + nums[j]
          const hit = sum === target
          t(
            3,
            { target, i, j, checks },
            hit
              ? `${nums[i]} + ${nums[j]} = ${sum}, the target. Return [${i}, ${j}] after ${checks} checks.`
              : `Check ${checks}: ${nums[i]} + ${nums[j]} = ${sum}, not ${target}.`,
          )
          if (hit) return
        }
      }
      t(6, { checks }, `No pair found after ${checks} checks: return [].`)
    },
  }
}

// Baldes do capítulo 1 (os mesmos da animação), para o rastreio do get.
export const ANIMALS = [
  ['cat', 3],
  ['dog', 5],
  ['owl', 1],
  ['bee', 2],
  ['ant', 4],
]
export const BUCKETS = 7

export function buildBuckets(entries = ANIMALS, size = BUCKETS) {
  const buckets = Array.from({ length: size }, () => [])
  for (const [key, value] of entries) buckets[hashOf(key, size)].push([key, value])
  return buckets
}

export const WORDS = ['red', 'blue', 'red', 'green', 'red', 'blue']
export const DUP_NUMS = [3, 8, 1, 9, 8, 4]
export const PAIR_NUMS = [3, 8, 4, 11, 6]
export const PAIR_TARGET = 10

export const TRACES = {
  bucketOf: bucketOfTrace('bee', BUCKETS),
  get: getTrace(buildBuckets(), 'bee'),
  countWords: countWordsTrace(WORDS),
  hasDuplicate: hasDuplicateTrace(DUP_NUMS),
  twoSum: twoSumTrace(PAIR_NUMS, PAIR_TARGET),
  twoSumBrute: twoSumBruteTrace(PAIR_NUMS, PAIR_TARGET),
}

export const traceSteps = (trace) => runTrace(trace)

// ---------------------------------------------------------------------------
// Animações. Cada passo tem `text`, `label`, um contador e o estado do desenho.

// Capítulo 1: as chaves entram nos baldes pela conta do hash; depois uma busca
// vai direto ao balde certo e compara só o que está lá dentro.
export function bucketSteps() {
  const size = BUCKETS
  const buckets = Array.from({ length: size }, () => [])
  const snapshot = () => buckets.map((bucket) => bucket.map(([key, value]) => ({ key, value })))
  const steps = [
    {
      label: `${size} buckets`,
      count: 0,
      buckets: snapshot(),
      key: null,
      calc: null,
      target: null,
      text: `A hash map is a row of ${size} numbered buckets. To decide where a key goes, it does not search: it computes the bucket from the key itself.`,
    },
  ]
  for (const [key, value] of ANIMALS) {
    const codes = codesOf(key)
    const sum = codes.reduce((a, b) => a + b, 0)
    const index = sum % size
    const collision = buckets[index].length > 0
    steps.push({
      label: `put("${key}", ${value})`,
      count: 1,
      buckets: snapshot(),
      key,
      calc: `${codes.join(' + ')} = ${sum}, ${sum} % ${size} = ${index}`,
      target: index,
      text: `Hash "${key}": add its letter codes (${codes.join(' + ')} = ${sum}) and keep the remainder by ${size}: ${index}.`,
    })
    buckets[index].push([key, value])
    steps.push({
      label: `put("${key}", ${value})`,
      count: 1,
      buckets: snapshot(),
      key,
      calc: `${codes.join(' + ')} = ${sum}, ${sum} % ${size} = ${index}`,
      target: index,
      collision,
      text: collision
        ? `Bucket ${index} already holds "${buckets[index][0][0]}". That is a collision: "${key}" joins the same bucket, in a short list.`
        : `"${key}" → ${value} goes into bucket ${index}. One calculation, one write.`,
    })
  }
  const key = 'bee'
  const codes = codesOf(key)
  const sum = codes.reduce((a, b) => a + b, 0)
  const index = sum % size
  const inside = buckets[index]
  steps.push({
    label: `get("${key}")`,
    count: 1,
    buckets: snapshot(),
    key,
    calc: `${codes.join(' + ')} = ${sum}, ${sum} % ${size} = ${index}`,
    target: index,
    lookup: true,
    text: `Now get("${key}"). Same calculation, same answer: bucket ${index}. The other ${size - 1} buckets are never opened.`,
  })
  inside.forEach(([k, v], position) => {
    const hit = k === key
    steps.push({
      label: `get("${key}")`,
      count: 1 + position + 1,
      buckets: snapshot(),
      key,
      calc: `${codes.join(' + ')} = ${sum}, ${sum} % ${size} = ${index}`,
      target: index,
      lookup: true,
      checking: position,
      found: hit ? position : null,
      text: hit
        ? `Compare with "${k}": a match. Return ${v}. Total: 1 jump + ${position + 1} comparisons, whatever the size of the map.`
        : `Compare with "${k}": not it. Only the keys inside this one bucket are compared.`,
    })
  })
  steps.push({
    ...steps.at(-1),
    text: 'With a good hash and enough buckets, each bucket holds 0, 1 or 2 keys. That is why get, set and has are O(1) on average.',
  })
  return steps
}

// Capítulo 2: contar palavras, uma por vez, com o mapa crescendo ao lado.
export function countSteps(words = WORDS) {
  const counts = new Map()
  const rows = () => [...counts].map(([key, value]) => ({ key, value }))
  const steps = [
    {
      label: `${words.length} words`,
      count: 0,
      pointer: null,
      rows: rows(),
      changed: null,
      text: 'Count how many times each word appears. The map starts empty: each word will be a key, its count the value.',
    },
  ]
  words.forEach((word, i) => {
    const before = counts.get(word) ?? 0
    counts.set(word, before + 1)
    steps.push({
      label: `i = ${i}`,
      count: i + 1,
      pointer: i,
      rows: rows(),
      changed: word,
      quick: false,
      text:
        before === 0
          ? `"${word}" is not in the map: add it with count 1.`
          : `"${word}" is already there with ${before}: look it up in O(1) and store ${before + 1}.`,
    })
  })
  const top = [...counts].toSorted((a, b) => b[1] - a[1])[0]
  steps.push({
    ...steps.at(-1),
    changed: top[0],
    text: `Done in one pass: ${words.length} words, ${words.length} lookups. The most frequent word is "${top[0]}", with ${top[1]}.`,
  })
  return steps
}

// Capítulo 3: procurar repetidos com um conjunto.
export function duplicateSteps(nums = DUP_NUMS) {
  const seen = []
  const steps = [
    {
      label: `${nums.length} numbers`,
      count: 0,
      pointer: null,
      seen: [],
      hit: null,
      text: 'Does any number appear twice? Walk the list once and keep a set of the numbers already visited.',
    },
  ]
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]
    if (seen.includes(x)) {
      steps.push({
        label: `i = ${i}`,
        count: i + 1,
        pointer: i,
        seen: [...seen],
        hit: x,
        first: nums.indexOf(x),
        text: `${x} is already in the set: it appeared at index ${nums.indexOf(x)}. Duplicate found after ${i + 1} checks.`,
      })
      return steps
    }
    seen.push(x)
    steps.push({
      label: `i = ${i}`,
      count: i + 1,
      pointer: i,
      seen: [...seen],
      hit: null,
      text: `Is ${x} in the set? No. Add it: the set now has ${seen.length} ${seen.length === 1 ? 'number' : 'numbers'}.`,
    })
  }
  return steps
}

// Capítulo 4: Two Sum com o mapa valor → índice.
export function twoSumSteps(nums = PAIR_NUMS, target = PAIR_TARGET) {
  const seen = new Map()
  const rows = () => [...seen].map(([key, value]) => ({ key, value }))
  const steps = [
    {
      label: `target = ${target}`,
      count: 0,
      pointer: null,
      need: null,
      rows: rows(),
      match: null,
      text: `Find two positions whose values add up to ${target}. For each number, ask the map: have I already seen the partner I need?`,
    },
  ]
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) {
      steps.push({
        label: `i = ${i}`,
        count: i + 1,
        pointer: i,
        need,
        rows: rows(),
        match: need,
        answer: [seen.get(need), i],
        text: `nums[${i}] = ${nums[i]} needs ${target} - ${nums[i]} = ${need}. The map has ${need} at index ${seen.get(need)}: answer [${seen.get(need)}, ${i}].`,
      })
      return steps
    }
    seen.set(nums[i], i)
    steps.push({
      label: `i = ${i}`,
      count: i + 1,
      pointer: i,
      need,
      rows: rows(),
      match: null,
      text: `nums[${i}] = ${nums[i]} needs ${need}. Not in the map, so store ${nums[i]} → ${i} and move on.`,
    })
  }
  return steps
}

// Capítulo 5: as mesmas contas por força bruta (todos os pares) e pelo mapa.
export function tradeoffSteps(nums = PAIR_NUMS, target = PAIR_TARGET) {
  const steps = [
    {
      label: 'brute force',
      mode: 'brute',
      count: 0,
      pair: null,
      memory: 0,
      text: 'Brute force: try every pair (i, j) and add them. No extra memory, but many checks.',
    },
  ]
  let checks = 0
  outer: for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      checks++
      const hit = nums[i] + nums[j] === target
      steps.push({
        label: 'brute force',
        mode: 'brute',
        count: checks,
        pair: [i, j],
        hit,
        memory: 0,
        quick: !hit,
        text: hit
          ? `${nums[i]} + ${nums[j]} = ${target}. Found after ${checks} pair checks.`
          : `Pair (${i}, ${j}): ${nums[i]} + ${nums[j]} = ${nums[i] + nums[j]}.`,
      })
      if (hit) break outer
    }
  }
  const lookups = twoSumSteps(nums, target).length - 1
  steps.push({
    label: 'hash map',
    mode: 'map',
    count: lookups,
    pair: twoSum(nums, target),
    hit: true,
    memory: lookups - 1,
    text: `With the map, the same answer took ${lookups} lookups, one per number, and ${lookups - 1} stored entries.`,
  })
  steps.push({
    label: 'n = 10,000',
    mode: 'map',
    count: lookups,
    pair: twoSum(nums, target),
    hit: true,
    memory: lookups - 1,
    text: 'For 10,000 numbers, brute force may need about 50 million pair checks (n² / 2). The map needs at most 10,000 lookups, paid for with up to 10,000 stored entries.',
  })
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório.

export const OPTIONS_BIG_O = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)']

export const CHALLENGES = [
  {
    title: 'Count the letters',
    trace: countCharsTrace('banana'),
    question: 'At the end, what is counts.get("a")?',
    options: ['1', '2', '3', '6'],
    answer: '3',
    hint: 'Watch the value stored for "a" each time the loop meets an "a".',
    explanation: '"banana" has three "a"s, and each one adds 1 to the same key.',
  },
  {
    title: 'Two Sum with a map',
    trace: twoSumTrace([5, 2, 8, 3], 11),
    question: 'What does twoSum([5, 2, 8, 3], 11) return?',
    options: ['[0, 2]', '[1, 2]', '[2, 3]', '[]'],
    answer: '[2, 3]',
    hint: 'For each number, the code looks for 11 minus that number in the map.',
    explanation: 'At i = 3 the value 3 needs 8, which the map stored at index 2.',
  },
  {
    title: 'First repeated letter',
    trace: firstRepeatTrace('abcbad'),
    question: 'What does firstRepeat("abcbad") return?',
    options: ['"a"', '"b"', '"c"', 'null'],
    answer: '"b"',
    hint: 'The function stops at the first letter that is already in the set.',
    explanation: 'The second "b" (index 3) comes before the second "a" (index 4).',
  },
  {
    title: 'Duplicate check with a set',
    trace: hasDuplicateTrace([2, 7, 5, 9]),
    question: 'What is the time complexity of hasDuplicate?',
    options: OPTIONS_BIG_O,
    answer: 'O(n)',
    hint: 'How many times does the loop run, and how much does each has / add cost?',
    explanation: 'One pass over n items, and each has / add is O(1) on average.',
  },
  {
    title: 'Brute force pairs',
    trace: twoSumBruteTrace([1, 5, 3, 7], 10),
    question: 'How many pairs does twoSumBrute check before it returns?',
    options: ['3', '4', '6', '12'],
    answer: '6',
    hint: 'Count the "Check" notes: the matching pair is the last one tried.',
    explanation: 'The only pair that sums to 10 is (2, 3), the sixth and last pair of 4 items.',
  },
  {
    title: 'The memory price',
    trace: twoSumTrace([4, 1, 6, 2, 9], 11),
    question: 'In the worst case, how much extra memory does twoSum use?',
    options: OPTIONS_BIG_O,
    answer: 'O(n)',
    hint: 'How many entries can the map hold if the pair is found only at the end?',
    explanation: 'The map can store one entry per number before the answer appears.',
  },
]
