import { formatValue, runTrace } from '../dsa/trace.js'

// Backtracking: funções puras do estudo. As árvores de decisão das animações, o
// rastreio linha a linha dos códigos e os desafios do laboratório saem daqui;
// os componentes só desenham o resultado.

export { formatValue }

// Grava a árvore de decisão enquanto o algoritmo roda de verdade. Cada nó nasce
// quando uma escolha é feita; `steps` guarda uma foto a cada evento (escolher,
// registrar resposta, desfazer, podar). Os nós nascem em pré-ordem, então "o que
// já apareceu" é só a quantidade de nós (`shown`).
function treeRecorder(pathText) {
  const nodes = []
  const steps = []
  const path = []
  const results = []
  const resultNodes = []

  function snap(text, extra = {}) {
    steps.push({
      shown: nodes.length,
      calls: nodes.filter((node) => !node.pruned).length,
      pruned: nodes.filter((node) => node.pruned).length,
      current: path.at(-1) ?? null,
      path: [...path],
      pathText: pathText(),
      results: [...results],
      resultNodes: [...resultNodes],
      text,
      ...extra,
    })
  }

  return {
    nodes,
    steps,
    // Escolha: um nó filho do atual entra no caminho. `record` registra a resposta no mesmo passo.
    enter(label, edge, text, { record } = {}) {
      const id = nodes.length
      nodes.push({ id, parent: path.at(-1) ?? null, depth: path.length, label, edge, pruned: false })
      path.push(id)
      if (record !== undefined) {
        results.push(record)
        resultNodes.push(id)
      }
      snap(text)
    },
    // Desfaz a escolha: volta ao nó pai.
    leave(text) {
      path.pop()
      snap(text, { quick: true })
    },
    // Poda: o filho é desenhado cortado e nunca é explorado.
    prune(label, edge, text) {
      nodes.push({ id: nodes.length, parent: path.at(-1), depth: path.length, label, edge, pruned: true })
      snap(text)
    },
    done(text) {
      path.length = 0
      snap(text)
    },
  }
}

// Posição de cada nó: as folhas ficam lado a lado na ordem em que nasceram e
// cada pai fica no meio dos filhos. Tudo em coordenadas do viewBox.
export function layoutTree(nodes, { width = 600, levelGap = 58, top = 18, margin = 44 } = {}) {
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

const withLayout = (recorder) => ({ nodes: recorder.nodes, steps: recorder.steps, layout: layoutTree(recorder.nodes) })
const list = (values) => formatValue(values)
// Rótulo curto dos nós da árvore, sem espaços: [1,2,3].
const compact = (values) => `[${values.join(',')}]`

// Capítulo 1: todas as strings de 2 caracteres com 0 e 1.
export function binaryTree() {
  const path = []
  const out = []
  const r = treeRecorder(() => `"${path.join('')}"`)
  r.enter('""', null, 'Goal: every 2-character string made of 0 and 1. The root is the empty path: nothing chosen yet.')
  function go() {
    if (path.length === 2) return
    for (const bit of ['0', '1']) {
      path.push(bit)
      const word = path.join('')
      const full = path.length === 2
      if (full) out.push(word)
      r.enter(
        `"${word}"`,
        bit,
        full
          ? `Choose ${bit}: the path is "${word}", 2 characters long. That is a complete answer: record it. This node is a leaf.`
          : `Choose ${bit}: the path is "${word}". Not complete yet, so explore deeper from here.`,
        full ? { record: `"${word}"` } : {},
      )
      go()
      path.pop()
      r.leave(`Un-choose ${bit}: remove it, and the path is back to "${path.join('')}". Now the next option can be tried.`)
    }
  }
  go()
  r.done(`Done: ${out.length} strings, one per leaf. Every path from the root to a leaf is one answer.`)
  return withLayout(r)
}

// Capítulo 2: subconjuntos (LeetCode 78). Cada nó já é uma resposta.
export function subsetsTree(nums = [1, 2, 3]) {
  const path = []
  const r = treeRecorder(() => list(path))
  r.enter('[]', null, `Subsets of ${list(nums)}. In this version every node is an answer, so the empty path [] is recorded first.`, { record: '[]' })
  function go(start) {
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i])
      const later = nums.slice(i + 1)
      r.enter(
        compact(path),
        `+${nums[i]}`,
        `Choose ${nums[i]}: record ${list(path)}. ${later.length ? `Only numbers after ${nums[i]} (${later.join(', ')}) may follow, so no subset repeats.` : `Nothing comes after ${nums[i]}, so this is a leaf.`}`,
        { record: list(path) },
      )
      go(i + 1)
      path.pop()
      r.leave(`Un-choose ${nums[i]}: back to ${list(path)}.`)
    }
  }
  go(0)
  r.done(`Done: ${2 ** nums.length} subsets for ${nums.length} items, one per node. Each item is either in or out: 2 × 2 × 2 = 8.`)
  return withLayout(r)
}

// Capítulo 3: permutações. A folha é um caminho com todos os itens.
export function permutationsTree(nums = [1, 2, 3]) {
  const path = []
  const used = nums.map(() => false)
  let count = 0
  const r = treeRecorder(() => list(path))
  r.enter('[]', null, `Orderings of ${list(nums)}. At each level, pick any number that is not in the path yet.`)
  function go() {
    if (path.length === nums.length) return
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue
      used[i] = true
      path.push(nums[i])
      const full = path.length === nums.length
      if (full) count++
      const left = nums.filter((_, j) => !used[j])
      r.enter(
        compact(path),
        `+${nums[i]}`,
        full
          ? `Choose ${nums[i]}: ${list(path)} uses every number. Record ordering number ${count}.`
          : `Choose ${nums[i]}: path ${list(path)}. Still free: ${left.join(', ')}.`,
        full ? { record: list(path) } : {},
      )
      go()
      used[i] = false
      path.pop()
      r.leave(`Un-choose ${nums[i]}: it is free again, and the path is back to ${list(path)}.`)
    }
  }
  go()
  r.done(`Done: ${count} orderings. 3 choices at the first level, 2 at the second, 1 at the last: 3 × 2 × 1 = 3! = 6.`)
  return withLayout(r)
}

// Capítulo 4: combinações de k itens entre 1..n.
export function combinationsTree(n = 4, k = 2) {
  const path = []
  let count = 0
  const r = treeRecorder(() => list(path))
  r.enter('[]', null, `Choose ${k} numbers out of 1 to ${n}, where order does not matter: [1, 2] and [2, 1] are the same answer.`)
  function go(start) {
    if (path.length === k) return
    for (let i = start; i <= n; i++) {
      path.push(i)
      const full = path.length === k
      if (full) count++
      r.enter(
        compact(path),
        `+${i}`,
        full
          ? `Choose ${i}: ${list(path)} has ${k} numbers. Record it (answer ${count}).`
          : i === n
            ? `Choose ${i}: path ${list(path)}. There is no number after ${n}, so this branch can never reach ${k} numbers: a dead end.`
            : `Choose ${i}: path ${list(path)}. The next pick must be bigger than ${i}, so no pair shows up twice.`,
        full ? { record: list(path) } : {},
      )
      go(i + 1)
      path.pop()
      r.leave(`Un-choose ${i}: back to ${list(path)}.`)
    }
  }
  go(1)
  r.done(`Done: ${count} combinations, C(${n}, ${k}) = 6. The branch [4] did work and found nothing: pruning removes that kind of waste.`)
  return withLayout(r)
}

// Capítulo 5: subconjuntos que somam `target`, com poda (a lista está ordenada).
export function pruningTree(nums = [1, 2, 3, 4], target = 5) {
  const path = []
  const r = treeRecorder(() => `${list(path)} sum ${path.reduce((a, b) => a + b, 0)}`)
  r.enter('[]=0', null, `Find subsets of ${list(nums)} that add up to ${target}. Each node shows the path and its sum. The list is sorted.`)
  function go(start, sum) {
    for (let i = start; i < nums.length; i++) {
      if (sum + nums[i] > target) {
        r.prune(
          `${compact([...path, nums[i]])}=${sum + nums[i]}`,
          `+${nums[i]}`,
          `Try ${nums[i]}: ${sum} + ${nums[i]} = ${sum + nums[i]}, more than ${target}. Prune: do not explore it, and break: the numbers after it are even bigger.`,
        )
        break
      }
      path.push(nums[i])
      const total = sum + nums[i]
      const hit = total === target
      r.enter(
        `${compact(path)}=${total}`,
        `+${nums[i]}`,
        hit ? `Choose ${nums[i]}: the sum is exactly ${target}. Record ${list(path)}.` : `Choose ${nums[i]}: path ${list(path)}, sum ${total}. Still below ${target}, keep exploring.`,
        hit ? { record: list(path) } : {},
      )
      if (!hit) go(i + 1, total)
      path.pop()
      r.leave(`Un-choose ${nums[i]}: back to ${list(path)}.`)
    }
  }
  go(0, 0)
  r.done('Done: 2 answers, [1, 4] and [2, 3]. Without pruning the search would visit all 16 subsets; here it explored 9 nodes and cut 4 branches.')
  return withLayout(r)
}

// Capítulo 6: quantas folhas a árvore tem conforme n cresce.
export const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1))

export function growthSteps(max = 8) {
  const steps = [
    {
      rows: 0,
      text: 'The number of leaves is the number of complete answers, and the search has to reach every one of them. Count them as n grows.',
    },
  ]
  for (let n = 1; n <= max; n++) {
    const subsets = 2 ** n
    const orders = factorial(n)
    steps.push({
      rows: n,
      label: `n = ${n}`,
      quick: n > 3 && n < max,
      text:
        n === 3
          ? '3 items: 8 subsets and 6 orderings, the two trees you already watched.'
          : n === max
            ? `${max} items: ${subsets.toLocaleString('en-US')} subsets, but ${orders.toLocaleString('en-US')} orderings. Each new item doubles the subsets and multiplies the orderings by n.`
            : `${n} item${n > 1 ? 's' : ''}: ${subsets} subsets, ${orders} ordering${orders > 1 ? 's' : ''}.`,
    })
  }
  steps.push({
    rows: max,
    label: 'n = 20',
    text: 'With 20 items: about 1 million subsets (fine), but 2.4 × 10¹⁸ orderings (never finishes). Backtracking only works on small inputs or with strong pruning.',
  })
  return steps
}

// Cada código de exemplo: as linhas, a entrada usada, os parâmetros da função e
// `run`, que refaz a execução de verdade chamando t(linha, variáveis, explicação).
export const TRACES = {
  binary: {
    input: 'n = 2',
    params: ['n'],
    code: [
      'function binary(n: number): string[] {',
      '  const out: string[] = [];',
      '  const path: string[] = [];',
      '  function go() {',
      '    if (path.length === n) {',
      "      out.push(path.join(''));",
      '      return;',
      '    }',
      "    for (const bit of ['0', '1']) {",
      '      path.push(bit); // choose',
      '      go();           // explore',
      '      path.pop();     // un-choose',
      '    }',
      '  }',
      '  go();',
      '  return out;',
      '}',
    ],
    run(t) {
      const n = 2
      const out = []
      const path = []
      t(0, { n }, 'The function receives n = 2: build every string of 2 characters, each one 0 or 1.')
      t(1, { n, out }, 'out will collect the complete answers.')
      t(2, { n, out, path }, 'path holds the choices made so far. It starts empty.')
      t(14, { n, out, path }, 'Start the search at the root of the tree.')
      function go(depth) {
        const full = path.length === n
        t(4, { path, out, depth }, full ? `path has ${n} characters: it is complete.` : `path has ${path.length} character${path.length === 1 ? '' : 's'}, not ${n} yet.`)
        if (full) {
          out.push(path.join(''))
          t(5, { path, out, depth }, `Record "${path.join('')}" and return to the caller.`)
          return
        }
        for (const bit of ['0', '1']) {
          path.push(bit)
          t(9, { path, bit, depth }, `Choose ${bit}: path is now ${list(path)}. Then explore from there.`)
          go(depth + 1)
          path.pop()
          t(11, { path, bit, out, depth }, `Back here: un-choose ${bit}, so path is ${list(path)} again.`)
        }
      }
      go(0)
      t(15, { out }, `Return ${list(out)}: 4 strings, one per leaf of the tree.`)
    },
  },
  subsets: {
    input: 'nums = [1, 2, 3]',
    params: ['nums'],
    code: [
      'function subsets(nums: number[]): number[][] {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  function go(start: number) {',
      '    out.push([...path]); // every node is an answer',
      '    for (let i = start; i < nums.length; i++) {',
      '      path.push(nums[i]); // choose',
      '      go(i + 1);          // explore',
      '      path.pop();         // un-choose',
      '    }',
      '  }',
      '  go(0);',
      '  return out;',
      '}',
    ],
    run(t) {
      const nums = [1, 2, 3]
      const out = []
      const path = []
      t(0, { nums }, 'The function receives nums = [1, 2, 3].')
      t(1, { nums, out }, 'out will collect every subset.')
      t(2, { nums, out, path }, 'path is the subset being built. It starts empty.')
      t(11, { nums, path }, 'Start at the root with start = 0: every number may be chosen.')
      function go(start, depth) {
        out.push([...path])
        t(4, { start, path, out, depth }, `Record a copy of ${list(path)}. out has ${out.length} subset${out.length === 1 ? '' : 's'}.`)
        for (let i = start; i < nums.length; i++) {
          path.push(nums[i])
          t(6, { start, i, path, depth }, `Choose nums[${i}] = ${nums[i]}: path is ${list(path)}. Explore with start = ${i + 1}.`)
          go(i + 1, depth + 1)
          path.pop()
          t(8, { start, i, path, depth }, `Un-choose ${nums[i]}: path is back to ${list(path)}.`)
        }
      }
      go(0, 0)
      t(12, { out }, `Return all ${out.length} subsets.`)
    },
  },
  permute: {
    input: 'nums = [1, 2, 3]',
    params: ['nums'],
    code: [
      'function permute(nums: number[]): number[][] {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  const used = nums.map(() => false);',
      '  function go() {',
      '    if (path.length === nums.length) {',
      '      out.push([...path]);',
      '      return;',
      '    }',
      '    for (let i = 0; i < nums.length; i++) {',
      '      if (used[i]) continue; // already in the path',
      '      used[i] = true; path.push(nums[i]); // choose',
      '      go();                                // explore',
      '      used[i] = false; path.pop();         // un-choose',
      '    }',
      '  }',
      '  go();',
      '  return out;',
      '}',
    ],
    run(t) {
      const nums = [1, 2, 3]
      const out = []
      const path = []
      const used = nums.map(() => false)
      t(0, { nums }, 'The function receives nums = [1, 2, 3].')
      t(1, { nums, out }, 'out will collect the orderings.')
      t(2, { nums, out, path }, 'path is the ordering being built.')
      t(3, { nums, path, used }, 'used marks which numbers are already in the path. None yet.')
      t(16, { nums, path, used }, 'Start the search at the root.')
      function go(depth) {
        if (path.length === nums.length) {
          out.push([...path])
          t(6, { path, out, depth }, `path ${list(path)} uses all 3 numbers: record it. out has ${out.length}.`)
          return
        }
        const skipped = []
        for (let i = 0; i < nums.length; i++) {
          if (used[i]) {
            skipped.push(nums[i])
            continue
          }
          used[i] = true
          path.push(nums[i])
          const skip = skipped.length ? `Skip ${skipped.join(' and ')} (already used). ` : ''
          t(11, { i, path, used, depth }, `${skip}Choose ${nums[i]}: path is ${list(path)}.`)
          go(depth + 1)
          used[i] = false
          path.pop()
          t(13, { i, path, used, depth }, `Un-choose ${nums[i]}: mark it free again. path is ${list(path)}.`)
        }
      }
      go(0)
      t(17, { out }, `Return ${out.length} orderings: 3 × 2 × 1.`)
    },
  },
  combine: {
    input: 'n = 4, k = 2',
    params: ['n', 'k'],
    code: [
      'function combine(n: number, k: number): number[][] {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  function go(start: number) {',
      '    if (path.length === k) {',
      '      out.push([...path]);',
      '      return;',
      '    }',
      '    for (let i = start; i <= n; i++) {',
      '      path.push(i);  // choose',
      '      go(i + 1);     // explore',
      '      path.pop();    // un-choose',
      '    }',
      '  }',
      '  go(1);',
      '  return out;',
      '}',
    ],
    run(t) {
      const n = 4
      const k = 2
      const out = []
      const path = []
      t(0, { n, k }, 'Choose k = 2 numbers out of 1 to 4.')
      t(1, { n, k, out }, 'out will collect the combinations.')
      t(2, { n, k, out, path }, 'path is the combination being built.')
      t(14, { n, k, path }, 'Start with start = 1: any number may be the first pick.')
      function go(start, depth) {
        if (path.length === k) {
          out.push([...path])
          t(5, { path, out, depth }, `path ${list(path)} has ${k} numbers: record it.`)
          return
        }
        if (start > n) t(8, { start, path, depth }, `start = ${start} is past n = ${n}: the loop runs zero times. Dead end, nothing recorded.`)
        for (let i = start; i <= n; i++) {
          path.push(i)
          t(9, { start, i, path, depth }, `Choose ${i}: path is ${list(path)}. The next pick starts at ${i + 1}.`)
          go(i + 1, depth + 1)
          path.pop()
          t(11, { start, i, path, depth }, `Un-choose ${i}: path is ${list(path)}.`)
        }
      }
      go(1, 0)
      t(15, { out }, `Return ${out.length} combinations.`)
    },
  },
  sumSubsets: {
    input: 'nums = [1, 2, 3, 4], target = 5',
    params: ['nums', 'target'],
    code: [
      'function sumSubsets(nums: number[], target: number) {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  function go(start: number, sum: number) {',
      '    if (sum === target) {',
      '      out.push([...path]);',
      '      return;',
      '    }',
      '    for (let i = start; i < nums.length; i++) {',
      '      if (sum + nums[i] > target) break; // prune',
      '      path.push(nums[i]);',
      '      go(i + 1, sum + nums[i]);',
      '      path.pop();',
      '    }',
      '  }',
      '  go(0, 0); // nums must be sorted for the break',
      '  return out;',
      '}',
    ],
    run(t) {
      const nums = [1, 2, 3, 4]
      const target = 5
      const out = []
      const path = []
      t(0, { nums, target }, 'Find the subsets of [1, 2, 3, 4] that add up to 5.')
      t(1, { nums, target, out }, 'out will collect the answers.')
      t(2, { nums, target, out, path }, 'path is the subset being built.')
      t(15, { nums, target, path }, 'Start with an empty path and sum 0. nums is sorted, which makes the break safe.')
      function go(start, sum, depth) {
        if (sum === target) {
          out.push([...path])
          t(5, { path, sum, out, depth }, `sum is ${sum}, exactly the target: record ${list(path)}.`)
          return
        }
        for (let i = start; i < nums.length; i++) {
          if (sum + nums[i] > target) {
            t(9, { path, sum, i, depth }, `${sum} + ${nums[i]} = ${sum + nums[i]} > ${target}: prune. Break, because every number after ${nums[i]} is bigger.`)
            break
          }
          path.push(nums[i])
          t(10, { path, sum, i, depth }, `${sum} + ${nums[i]} = ${sum + nums[i]} fits. Choose ${nums[i]}: path is ${list(path)}.`)
          go(i + 1, sum + nums[i], depth + 1)
          path.pop()
          t(12, { path, sum, i, depth }, `Un-choose ${nums[i]}: path is ${list(path)}, sum ${sum}.`)
        }
      }
      go(0, 0, 0)
      t(16, { out }, `Return ${list(out)}.`)
    },
  },
  countLeaves: {
    input: 'n = 3',
    params: ['n'],
    code: [
      'function countLeaves(n: number): number {',
      '  if (n === 0) return 1; // one complete answer',
      '  const skip = countLeaves(n - 1); // item left out',
      '  const take = countLeaves(n - 1); // item put in',
      '  return skip + take;',
      '}',
    ],
    run(t) {
      function count(n, depth) {
        t(1, { n, depth }, n === 0 ? 'n is 0: no items left to decide. This is one leaf: return 1.' : `n = ${n}: ${n} item${n === 1 ? '' : 's'} still to decide.`)
        if (n === 0) return 1
        t(2, { n, depth }, `Branch 1: leave the item out and count the leaves below, countLeaves(${n - 1}).`)
        const skip = count(n - 1, depth + 1)
        t(3, { n, skip, depth }, `skip = ${skip}. Branch 2: put the item in, countLeaves(${n - 1}) again.`)
        const take = count(n - 1, depth + 1)
        t(4, { n, skip, take, depth }, `Return ${skip} + ${take} = ${skip + take}: double the count one level below.`)
        return skip + take
      }
      const total = count(3, 0)
      t(4, { total, depth: 0 }, `Final answer: ${total} leaves for n = 3, which is 2³. One more item would double it to 16.`)
    },
  },
  noPop: {
    input: 'nums = [1, 2]',
    params: ['nums'],
    code: [
      'function subsets(nums: number[]): number[][] {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  function go(start: number) {',
      '    out.push([...path]);',
      '    for (let i = start; i < nums.length; i++) {',
      '      path.push(nums[i]);',
      '      go(i + 1);',
      '      // bug: path.pop() is missing',
      '    }',
      '  }',
      '  go(0);',
      '  return out;',
      '}',
    ],
    run(t) {
      const nums = [1, 2]
      const out = []
      const path = []
      t(0, { nums }, 'The function receives nums = [1, 2].')
      t(1, { nums, out }, 'out starts empty.')
      t(2, { nums, out, path }, 'path starts empty.')
      t(11, { nums, path }, 'Start at the root.')
      function go(start, depth) {
        out.push([...path])
        t(4, { start, path, out, depth }, `Record ${list(path)}.`)
        for (let i = start; i < nums.length; i++) {
          path.push(nums[i])
          t(6, { start, i, path, depth }, `Choose ${nums[i]}: path is ${list(path)}.`)
          go(i + 1, depth + 1)
          t(8, { start, i, path, depth }, `Back from the call, but nothing removes ${nums[i]}: path is still ${list(path)}.`)
        }
      }
      go(0, 0)
      t(12, { out }, `Return ${list(out)}.`)
    },
  },
  countPerms: {
    input: 'n = 3',
    params: ['n'],
    code: [
      'function countPerms(n: number): number {',
      '  if (n === 0) return 1;',
      '  let total = 0;',
      '  for (let i = 0; i < n; i++) {',
      '    total += countPerms(n - 1); // one branch per choice',
      '  }',
      '  return total;',
      '}',
    ],
    run(t) {
      function count(n, depth) {
        t(1, { n, depth }, n === 0 ? 'n is 0: a complete ordering. Return 1.' : `n = ${n}: there are ${n} ways to pick the next item.`)
        if (n === 0) return 1
        let total = 0
        for (let i = 0; i < n; i++) {
          total += count(n - 1, depth + 1)
          t(4, { n, i, total, depth }, `Choice ${i + 1} of ${n} is done: total = ${total}.`)
        }
        t(6, { n, total, depth }, `Return ${total}.`)
        return total
      }
      const total = count(3, 0)
      t(6, { total, depth: 0 }, `countPerms(3) = ${total} = 3 × 2 × 1.`)
    },
  },
  combineBound: {
    input: 'n = 4, k = 3',
    params: ['n', 'k'],
    code: [
      'function combine(n: number, k: number): number[][] {',
      '  const out: number[][] = [];',
      '  const path: number[] = [];',
      '  function go(start: number) {',
      '    if (path.length === k) {',
      '      out.push([...path]);',
      '      return;',
      '    }',
      '    const last = n - (k - path.length) + 1; // prune',
      '    for (let i = start; i <= last; i++) {',
      '      path.push(i);',
      '      go(i + 1);',
      '      path.pop();',
      '    }',
      '  }',
      '  go(1);',
      '  return out;',
      '}',
    ],
    run(t) {
      const n = 4
      const k = 3
      const out = []
      const path = []
      t(0, { n, k }, 'Choose k = 3 numbers out of 1 to 4.')
      t(1, { n, k, out }, 'out starts empty.')
      t(2, { n, k, out, path }, 'path starts empty.')
      t(15, { n, k, path }, 'Start with start = 1.')
      function go(start, depth) {
        if (path.length === k) {
          out.push([...path])
          t(5, { path, out, depth }, `path ${list(path)} has 3 numbers: record it.`)
          return
        }
        const need = k - path.length
        const last = n - need + 1
        t(8, { start, path, last, depth }, `${need} more number${need === 1 ? '' : 's'} needed, so the first of them can be at most ${n} − ${need} + 1 = ${last}.`)
        for (let i = start; i <= last; i++) {
          path.push(i)
          t(10, { start, i, last, path, depth }, `Choose ${i}: path is ${list(path)}.`)
          go(i + 1, depth + 1)
          path.pop()
          t(12, { i, path, depth }, `Un-choose ${i}: path is ${list(path)}.`)
        }
      }
      go(1, 0)
      t(16, { out }, `Return ${out.length} combinations, and no branch was a dead end.`)
    },
  },
}

// Passos do rastreio de um dos códigos acima (pelo nome).
export const traceSteps = (key) => runTrace(TRACES[key])

// Laboratório: em cada desafio, rode o código e responda.
export const CHALLENGES = [
  {
    title: 'Forgot to un-choose',
    trace: TRACES.noPop,
    question: 'This version never calls path.pop(). What does it return for [1, 2]?',
    options: ['[[], [1], [1, 2], [2]]', '[[], [1], [1, 2], [1, 2, 2]]', '[[], [1], [2]]', '[[1, 2]]'],
    answer: '[[], [1], [1, 2], [1, 2, 2]]',
    hint: 'Watch path after the first call returns. Is the 2 ever removed?',
    explanation: 'Without the un-choose step, the 2 stays in the path, and the next branch starts from [1, 2] instead of [].',
  },
  {
    title: 'Count the orderings',
    trace: TRACES.countPerms,
    question: 'countPerms(3) returns 6. What does countPerms(4) return?',
    options: ['8', '12', '16', '24'],
    answer: '24',
    hint: 'The first level has 4 branches, and each one is a full countPerms(3).',
    explanation: '4 branches × 6 leaves each = 24, which is 4!.',
  },
  {
    title: 'Prune with a bound',
    trace: TRACES.combineBound,
    question: 'For combine(4, 3), what is the largest number the root loop tries?',
    options: ['1', '2', '3', '4'],
    answer: '2',
    hint: 'Look at the value of last on the first call.',
    explanation: 'last = 4 − 3 + 1 = 2. Starting at 3 would leave only 3 and 4: not enough for 3 picks.',
  },
  {
    title: 'Cost of subsets',
    trace: TRACES.subsets,
    question: 'What is the time complexity of subsets for n items?',
    options: ['O(n²)', 'O(n log n)', 'O(n · 2ⁿ)', 'O(n!)'],
    answer: 'O(n · 2ⁿ)',
    hint: 'How many subsets are recorded, and how long does copying one take?',
    explanation: 'There are 2ⁿ subsets, and copying each one into out costs up to n.',
  },
  {
    title: 'Cost of permutations',
    trace: TRACES.permute,
    question: 'How many complete answers does permute produce for n distinct items?',
    options: ['n²', '2ⁿ', 'n!', 'n · k'],
    answer: 'n!',
    hint: 'Count the choices at each level of the tree: 3, then 2, then 1.',
    explanation: 'n choices, then n − 1, then n − 2… The product is n!.',
  },
]
