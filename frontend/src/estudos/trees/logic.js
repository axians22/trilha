import { formatValue, runTrace } from '../dsa/trace.js'

// Árvores: funções puras do estudo. A árvore de exemplo, a posição de cada nó no
// desenho, os passos das animações, os rastreios linha a linha e os desafios do
// laboratório saem daqui; os componentes só desenham.

export { formatValue }

// Árvore a partir da lista por níveis, no formato do LeetCode (null = sem filho).
const make = (val) => ({ val, left: null, right: null })

export function fromLevelOrder(values) {
  if (values.length === 0 || values[0] === null) return null
  const root = make(values[0])
  const queue = [root]
  let i = 1
  while (queue.length > 0 && i < values.length) {
    const node = queue.shift()
    for (const side of ['left', 'right']) {
      if (i < values.length && values[i] !== null) {
        node[side] = make(values[i])
        queue.push(node[side])
      }
      i++
    }
  }
  return root
}

const listText = (values) => `[${values.map((value) => (value === null ? 'null' : value)).join(', ')}]`
const val = (node) => (node ? node.val : null)

// A árvore de exemplo dos capítulos: uma árvore de busca binária com 7 nós.
//         8
//       /   \
//      4     12
//     / \      \
//    2   6      14
//       /
//      5
export const MAIN = [8, 4, 12, 2, 6, null, 14, null, null, 5]
export const MAIN_TEXT = listText(MAIN)

export function preorder(node, out = []) {
  if (!node) return out
  out.push(node.val)
  preorder(node.left, out)
  preorder(node.right, out)
  return out
}

export function inorder(node, out = []) {
  if (!node) return out
  inorder(node.left, out)
  out.push(node.val)
  inorder(node.right, out)
  return out
}

export function postorder(node, out = []) {
  if (!node) return out
  postorder(node.left, out)
  postorder(node.right, out)
  out.push(node.val)
  return out
}

export function levels(root) {
  const result = []
  const queue = root ? [root] : []
  while (queue.length > 0) {
    const size = queue.length
    const level = []
    for (let i = 0; i < size; i++) {
      const node = queue.shift()
      level.push(node.val)
      if (node.left) queue.push(node.left)
      if (node.right) queue.push(node.right)
    }
    result.push(level)
  }
  return result
}

export function maxDepth(node) {
  return node ? 1 + Math.max(maxDepth(node.left), maxDepth(node.right)) : 0
}

export function invert(node) {
  if (!node) return null
  ;[node.left, node.right] = [node.right, node.left]
  invert(node.left)
  invert(node.right)
  return node
}

export function lcaBST(root, p, q) {
  let node = root
  while (node) {
    if (p < node.val && q < node.val) node = node.left
    else if (p > node.val && q > node.val) node = node.right
    else return node.val
  }
  return null
}

// Posição de cada nó: x pela ordem in-order (da esquerda para a direita) e y pela
// profundidade. Assim nenhum nó cai em cima de outro.
export function layoutTree(root) {
  const pos = {}
  const edges = []
  let index = 0
  let deepest = 0
  function walk(node, depth) {
    if (!node) return
    walk(node.left, depth + 1)
    pos[node.val] = { x: 24 + index * 40, y: 22 + depth * 50 }
    index++
    deepest = Math.max(deepest, depth)
    walk(node.right, depth + 1)
    if (node.left) edges.push([node.val, node.left.val])
    if (node.right) edges.push([node.val, node.right.val])
  }
  walk(root, 0)
  return { pos, edges, width: 48 + (index - 1) * 40, height: 56 + deepest * 50 }
}

// ---------------------------------------------------------------------------
// Rastreios linha a linha. Cada um é { input, params, code, run }.

function countLeavesTrace(values) {
  return {
    input: `root = ${listText(values)}`,
    params: ['node'],
    code: [
      'function countLeaves(node: TreeNode | null): number {',
      '  if (node === null) return 0;',
      '  if (!node.left && !node.right) return 1;',
      '  const left = countLeaves(node.left);',
      '  const right = countLeaves(node.right);',
      '  return left + right;',
      '}',
    ],
    run(t) {
      function go(node, depth) {
        if (node === null) {
          t(1, { node: null, depth }, 'node is null: an empty spot under a parent. It holds 0 leaves, return 0.')
          return 0
        }
        t(1, { node: node.val, depth }, `countLeaves(${node.val}): node is ${node.val}, not null, so keep going.`)
        const leaf = !node.left && !node.right
        t(
          2,
          { node: node.val, depth },
          leaf
            ? `${node.val} has no left and no right child: it is a leaf. Return 1.`
            : `${node.val} has at least one child (left: ${val(node.left)}, right: ${val(node.right)}), so it is not a leaf.`,
        )
        if (leaf) return 1
        t(3, { node: node.val, depth }, `Go down into the left child of ${node.val}: ${val(node.left)}.`)
        const left = go(node.left, depth + 1)
        t(4, { node: node.val, left, depth }, `The left side of ${node.val} has ${left} leaves. Now go down into the right child: ${val(node.right)}.`)
        const right = go(node.right, depth + 1)
        t(5, { node: node.val, left, right, depth }, `Return ${left} + ${right} = ${left + right}: the leaves under ${node.val}.`)
        return left + right
      }
      go(fromLevelOrder(values), 0)
    },
  }
}

// Percurso recursivo (pre, in ou post): a linha do push muda de lugar.
function traversalTrace(order, values) {
  const name = order
  const lines = {
    preorder: ['  out.push(node.val);', `  ${name}(node.left, out);`, `  ${name}(node.right, out);`],
    inorder: [`  ${name}(node.left, out);`, '  out.push(node.val);', `  ${name}(node.right, out);`],
    postorder: [`  ${name}(node.left, out);`, `  ${name}(node.right, out);`, '  out.push(node.val);'],
  }[order]
  return {
    input: `root = ${listText(values)}, out = []`,
    params: ['node', 'out'],
    code: [`function ${name}(node: TreeNode | null, out: number[]) {`, '  if (node === null) return;', ...lines, '}'],
    run(t) {
      const out = []
      function go(node, depth) {
        if (node === null) {
          t(1, { node: null, out, depth }, 'node is null: nothing here. Return to the parent.')
          return
        }
        t(1, { node: node.val, out, depth }, `${name}(${node.val}): node is ${node.val}, not null.`)
        for (let k = 0; k < 3; k++) {
          const line = lines[k]
          if (line.includes('push')) {
            out.push(node.val)
            const when = { preorder: 'before its children', inorder: 'after its left side and before its right side', postorder: 'after both children' }[order]
            t(2 + k, { node: node.val, out, depth }, `Write ${node.val} into out (${when}). out is now ${formatValue(out)}.`)
          } else {
            const side = line.includes('left') ? 'left' : 'right'
            t(2 + k, { node: node.val, out, depth }, `Go down into the ${side} child of ${node.val}: ${val(node[side])}.`)
            go(node[side], depth + 1)
          }
        }
      }
      go(fromLevelOrder(values), 0)
      t(5, { out }, `The first call ends. out = ${formatValue(out)}.`)
    },
  }
}

function levelOrderTrace(values) {
  return {
    input: `root = ${listText(values)}`,
    params: ['root'],
    code: [
      'function levelOrder(root: TreeNode | null): number[][] {',
      '  if (root === null) return [];',
      '  const result: number[][] = [];',
      '  const queue: TreeNode[] = [root];',
      '  while (queue.length > 0) {',
      '    const size = queue.length; // nodes on this level',
      '    const level: number[] = [];',
      '    for (let i = 0; i < size; i++) {',
      '      const node = queue.shift()!;',
      '      level.push(node.val);',
      '      if (node.left) queue.push(node.left);',
      '      if (node.right) queue.push(node.right);',
      '    }',
      '    result.push(level);',
      '  }',
      '  return result;',
      '}',
    ],
    run(t) {
      const root = fromLevelOrder(values)
      const result = []
      const queue = [root]
      const q = () => queue.map((node) => node.val)
      t(1, { root: root.val }, `root is ${root.val}, not null.`)
      t(3, { root: root.val, result, queue: q() }, `The queue starts with only the root, ${root.val}.`)
      while (queue.length > 0) {
        t(4, { result, queue: q() }, `The queue has ${queue.length} node(s), so there is another level to read.`)
        const size = queue.length
        const level = []
        t(6, { result, queue: q(), size, level }, `size = ${size}: exactly the nodes of this level are in the queue right now. level starts empty.`)
        for (let i = 0; i < size; i++) {
          const node = queue.shift()
          t(8, { queue: q(), size, i, node: node.val, level }, `Take ${node.val} from the front of the queue.`)
          level.push(node.val)
          t(9, { queue: q(), size, i, node: node.val, level }, `Add ${node.val} to this level: ${formatValue(level)}.`)
          if (node.left) {
            queue.push(node.left)
            t(10, { queue: q(), node: node.val, level }, `${node.val} has a left child, ${node.left.val}: it goes to the back of the queue.`)
          }
          if (node.right) {
            queue.push(node.right)
            t(11, { queue: q(), node: node.val, level }, `${node.val} has a right child, ${node.right.val}: it goes to the back of the queue.`)
          }
        }
        result.push(level)
        t(13, { result, queue: q() }, `Level done: result is now ${formatValue(result)}.`)
      }
      t(15, { result }, `The queue is empty. Return ${formatValue(result)}.`)
    },
  }
}

function maxDepthTrace(values) {
  return {
    input: `root = ${listText(values)}`,
    params: ['node'],
    code: [
      'function maxDepth(node: TreeNode | null): number {',
      '  if (node === null) return 0;',
      '  const left = maxDepth(node.left);',
      '  const right = maxDepth(node.right);',
      '  return 1 + Math.max(left, right);',
      '}',
    ],
    run(t) {
      function go(node, depth) {
        if (node === null) {
          t(1, { node: null, depth }, 'node is null: an empty tree has depth 0. Return 0.')
          return 0
        }
        t(1, { node: node.val, depth }, `maxDepth(${node.val}): not null. It first needs the depth of both sides.`)
        t(2, { node: node.val, depth }, `Ask the left child of ${node.val} (${val(node.left)}) for its depth.`)
        const left = go(node.left, depth + 1)
        t(3, { node: node.val, left, depth }, `The left side of ${node.val} answered ${left}. Now ask the right child (${val(node.right)}).`)
        const right = go(node.right, depth + 1)
        const answer = 1 + Math.max(left, right)
        t(4, { node: node.val, left, right, depth }, `${node.val} returns 1 + max(${left}, ${right}) = ${answer}: itself plus its deeper side.`)
        return answer
      }
      go(fromLevelOrder(values), 0)
    },
  }
}

function invertTrace(values) {
  return {
    input: `root = ${listText(values)}`,
    params: ['node'],
    code: [
      'function invertTree(node: TreeNode | null): TreeNode | null {',
      '  if (node === null) return null;',
      '  [node.left, node.right] = [node.right, node.left];',
      '  invertTree(node.left);',
      '  invertTree(node.right);',
      '  return node;',
      '}',
    ],
    run(t) {
      const root = fromLevelOrder(values)
      function go(node, depth) {
        if (node === null) {
          t(1, { node: null, depth }, 'node is null: nothing to swap. Return null.')
          return null
        }
        t(1, { node: node.val, depth, left: val(node.left), right: val(node.right) }, `invertTree(${node.val}): left is ${val(node.left)}, right is ${val(node.right)}.`)
        ;[node.left, node.right] = [node.right, node.left]
        t(2, { node: node.val, depth, left: val(node.left), right: val(node.right) }, `Swap the two children of ${node.val}: now left is ${val(node.left)} and right is ${val(node.right)}.`)
        t(3, { node: node.val, depth }, `Invert the subtree under the new left child, ${val(node.left)}.`)
        go(node.left, depth + 1)
        t(4, { node: node.val, depth }, `Invert the subtree under the new right child, ${val(node.right)}.`)
        go(node.right, depth + 1)
        t(5, { node: node.val, depth }, `Everything under ${node.val} is mirrored. Return ${node.val}.`)
        return node
      }
      go(root, 0)
      t(5, { result: levels(root).flat() }, `Done. Read level by level, the tree is now ${formatValue(levels(root).flat())}.`)
    },
  }
}

function searchTrace(values, target) {
  return {
    input: `root = ${listText(values)}, target = ${target}`,
    params: ['node', 'target'],
    code: [
      'function search(node: TreeNode | null, target: number) {',
      '  while (node !== null) {',
      '    if (target === node.val) return node;',
      '    node = target < node.val ? node.left : node.right;',
      '  }',
      '  return null;',
      '}',
    ],
    run(t) {
      let node = fromLevelOrder(values)
      let checked = 0
      t(0, { node: node.val, target }, `Start at the root, ${node.val}, looking for ${target}.`)
      while (node !== null) {
        t(1, { node: node.val, target }, `node is ${node.val}, not null: keep searching.`)
        checked++
        if (target === node.val) {
          t(2, { node: node.val, target }, `${target} === ${node.val}: found it after looking at ${checked} nodes. Return it.`)
          return
        }
        t(2, { node: node.val, target }, `${target} is not ${node.val}.`)
        const before = node.val
        const goLeft = target < node.val
        node = goLeft ? node.left : node.right
        t(
          3,
          { node: val(node), target },
          goLeft
            ? `${target} < ${before}: everything smaller lives on the left. Go left to ${val(node)}; the whole right side is skipped.`
            : `${target} > ${before}: everything bigger lives on the right. Go right to ${val(node)}; the whole left side is skipped.`,
        )
      }
      t(5, { node: null, target }, `Fell off the tree: ${target} is not here. Return null.`)
    },
  }
}

function lcaTrace(values, p, q) {
  return {
    input: `root = ${listText(values)}, p = ${p}, q = ${q}`,
    params: ['root', 'p', 'q'],
    code: [
      'function lca(root: TreeNode, p: number, q: number) {',
      '  let node: TreeNode | null = root;',
      '  while (node !== null) {',
      '    if (p < node.val && q < node.val) node = node.left;',
      '    else if (p > node.val && q > node.val) node = node.right;',
      '    else return node; // p and q split here',
      '  }',
      '  return null;',
      '}',
    ],
    run(t) {
      const root = fromLevelOrder(values)
      let node = root
      t(1, { root: root.val, p, q, node: node.val }, `Start at the root, ${node.val}.`)
      while (node !== null) {
        t(2, { p, q, node: node.val }, `node is ${node.val}: compare p = ${p} and q = ${q} with it.`)
        if (p < node.val && q < node.val) {
          const before = node.val
          node = node.left
          t(3, { p, q, node: val(node) }, `${p} and ${q} are both smaller than ${before}: both live on the left. Move left to ${val(node)}.`)
          continue
        }
        t(3, { p, q, node: node.val }, `Are both smaller than ${node.val}? No.`)
        if (p > node.val && q > node.val) {
          const before = node.val
          node = node.right
          t(4, { p, q, node: val(node) }, `${p} and ${q} are both bigger than ${before}: both live on the right. Move right to ${val(node)}.`)
          continue
        }
        t(4, { p, q, node: node.val }, `Are both bigger than ${node.val}? No.`)
        t(5, { p, q, node: node.val }, `So ${p} and ${q} are on different sides of ${node.val} (or one of them is ${node.val}). The paths split here: return ${node.val}.`)
        return
      }
      t(7, { p, q, node: null }, 'Not found: return null.')
    },
  }
}

// O exemplo de LeetCode 235 e 102.
export const BST_235 = [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]
export const SMALL = [1, 2, 3, 4, 5]
export const TREE_102 = [3, 9, 20, null, null, 15, 7]
export const SKEWED = [1, null, 2, null, 3]
export const INVERT_226 = [4, 2, 7, 1, 3]

export const TRACES = {
  countLeaves: countLeavesTrace(MAIN),
  inorder: traversalTrace('inorder', MAIN),
  levelOrder: levelOrderTrace(MAIN),
  maxDepth: maxDepthTrace(MAIN),
  invertTree: invertTrace(INVERT_226),
  search: searchTrace(MAIN, 5),
  lca: lcaTrace(BST_235, 3, 5),
  // Laboratório.
  preorderLab: traversalTrace('preorder', SMALL),
  postorderLab: traversalTrace('postorder', SMALL),
  levelOrderLab: levelOrderTrace(TREE_102),
  maxDepthLab: maxDepthTrace(SKEWED),
  lcaLab: lcaTrace(BST_235, 0, 5),
  inorderLab: traversalTrace('inorder', SMALL),
}

export const traceSteps = (key) => runTrace(TRACES[key])

// ---------------------------------------------------------------------------
// Passos das animações. Cada passo: text, label, tones (valor → tom do nó),
// edgeTones ("pai-filho" → tom), badges (valor → texto embaixo do nó), lists
// (filas, pilhas e saídas ao lado do desenho) e layout (posições dos nós).

const edgeKey = (a, b) => `${a}-${b}`

function parentsOf(root) {
  const parent = {}
  ;(function walk(node) {
    if (!node) return
    for (const child of [node.left, node.right]) {
      if (child) {
        parent[child.val] = node.val
        walk(child)
      }
    }
  })(root)
  return parent
}

function childrenText(node) {
  if (!node.left && !node.right) return 'It has no children: it is a leaf.'
  if (node.left && node.right) return `Its children are ${node.left.val} (left) and ${node.right.val} (right).`
  return node.left ? `Only a left child, ${node.left.val}.` : `Only a right child, ${node.right.val}.`
}

// Vocabulário: raiz, filhos, folhas, profundidade, altura e subárvore.
export function vocabularySteps() {
  const root = fromLevelOrder(MAIN)
  const layout = layoutTree(root)
  const all = preorder(root)
  const depthOf = {}
  levels(root).forEach((level, depth) => level.forEach((value) => (depthOf[value] = depth)))
  const allTones = (tone) => Object.fromEntries(all.map((value) => [value, tone]))
  const base = { label: 'binary tree', layout, lists: [] }
  return [
    {
      ...base,
      tones: {},
      text: 'A tree is a set of nodes joined by links, with no loops. Each node holds a value. In a binary tree, every node has at most two children: a left one and a right one.',
    },
    { ...base, tones: { 8: 'current' }, text: 'The node at the top, 8, is the root. It is the only node with no parent: every path starts here.' },
    {
      ...base,
      tones: { 8: 'special', 4: 'current', 12: 'current' },
      edgeTones: { [edgeKey(8, 4)]: 'active', [edgeKey(8, 12)]: 'active' },
      text: '4 and 12 hang directly below 8: they are the children of 8, and 8 is their parent. 4 and 12 are siblings.',
    },
    {
      ...base,
      tones: { ...allTones('dim'), 2: 'done', 5: 'done', 14: 'done' },
      text: 'Nodes with no children are leaves: 2, 5 and 14. Every other node is an internal node.',
    },
    {
      ...base,
      tones: {},
      badges: Object.fromEntries(all.map((value) => [value, `d=${depthOf[value]}`])),
      text: 'The depth of a node is how many links you follow from the root to reach it. The root has depth 0, 4 and 12 have depth 1, and 5 has depth 3.',
    },
    {
      ...base,
      tones: { ...allTones('dim'), 8: 'current', 4: 'current', 6: 'current', 5: 'current' },
      edgeTones: { [edgeKey(8, 4)]: 'active', [edgeKey(4, 6)]: 'active', [edgeKey(6, 5)]: 'active' },
      text: 'The height of the tree is the longest path from the root down to a leaf: 8 → 4 → 6 → 5, which is 3 links. LeetCode calls the number of nodes on that path the maximum depth: 4.',
    },
    {
      ...base,
      tones: { ...allTones('dim'), 4: 'special', 2: 'special', 6: 'special', 5: 'special' },
      edgeTones: { [edgeKey(4, 2)]: 'special', [edgeKey(4, 6)]: 'special', [edgeKey(6, 5)]: 'special' },
      text: 'Any node together with everything below it is a subtree. Here is the subtree rooted at 4. This is why tree code is recursive: each child is the root of a smaller tree.',
    },
  ]
}

// DFS recursivo: entra no nó, desce, e escreve o valor antes, no meio ou depois dos filhos.
export function dfsSteps(order) {
  const root = fromLevelOrder(MAIN)
  const layout = layoutTree(root)
  const parent = parentsOf(root)
  const steps = []
  const stack = []
  const out = []
  const when = {
    preorder: 'Preorder writes a node as soon as it arrives, before its children.',
    inorder: 'Inorder writes a node between its left and its right side.',
    postorder: 'Postorder writes a node only after both of its children are finished.',
  }[order]

  function snap(current, text, quick = false) {
    const tones = {}
    for (const value of stack) tones[value] = 'frontier'
    for (const value of out) tones[value] = 'done'
    if (current !== null) tones[current] = 'current'
    const edgeTones = {}
    for (let k = 1; k < stack.length; k++) edgeTones[edgeKey(stack[k - 1], stack[k])] = 'active'
    steps.push({
      label: order,
      layout,
      tones,
      edgeTones,
      quick,
      count: out.length,
      lists: [
        { label: 'call stack (top on the right)', items: [...stack], tone: 'amber' },
        { label: 'visit order', items: [...out], tone: 'emerald' },
      ],
      text,
    })
  }

  snap(null, `Depth-first search goes as deep as it can before turning back. ${when}`)
  function visit(node) {
    stack.push(node.val)
    snap(node.val, `Call dfs(${node.val}). ${childrenText(node)}`)
    if (order === 'preorder') {
      out.push(node.val)
      snap(node.val, `Preorder: write ${node.val} now, before going down.`, true)
    }
    if (node.left) visit(node.left)
    if (order === 'inorder') {
      out.push(node.val)
      snap(node.val, `Inorder: the left side of ${node.val} is finished, so write ${node.val} now.`, true)
    }
    if (node.right) visit(node.right)
    if (order === 'postorder') {
      out.push(node.val)
      snap(node.val, `Postorder: both sides of ${node.val} are finished, so write ${node.val} now.`, true)
    }
    stack.pop()
    if (parent[node.val] !== undefined) snap(parent[node.val], `dfs(${node.val}) returns. Back up to its parent, ${parent[node.val]}.`, true)
  }
  visit(root)
  snap(null, `The call on the root returns and the traversal is over. ${order[0].toUpperCase()}${order.slice(1)}: ${out.join(', ')}.`)
  return steps
}

// BFS por níveis com uma fila.
export function bfsSteps() {
  const root = fromLevelOrder(MAIN)
  const layout = layoutTree(root)
  const steps = []
  const queue = [{ node: root, level: 0 }]
  const out = []
  const levelOf = { [root.val]: 0 }
  function snap(current, text, edgeTones = {}, quick = false) {
    const tones = {}
    for (const item of queue) tones[item.node.val] = 'frontier'
    for (const value of out) tones[value] = 'done'
    if (current !== null) tones[current] = 'current'
    const badges = {}
    for (const value of out) badges[value] = `L${levelOf[value]}`
    steps.push({
      label: 'level order',
      layout,
      tones,
      edgeTones,
      badges,
      quick,
      count: out.length,
      lists: [
        { label: 'queue (front on the left)', items: queue.map((item) => item.node.val), tone: 'amber' },
        { label: 'visit order', items: [...out], tone: 'emerald' },
      ],
      text,
    })
  }
  snap(null, 'Breadth-first search reads the tree level by level, like reading a page line by line. It needs a queue: first in, first out. Start by putting the root, 8, in the queue.')
  while (queue.length > 0) {
    const { node, level } = queue.shift()
    out.push(node.val)
    snap(node.val, `Take ${node.val} from the front of the queue and visit it. It is on level ${level}.`)
    const kids = [node.left, node.right].filter(Boolean)
    for (const child of kids) {
      queue.push({ node: child, level: level + 1 })
      levelOf[child.val] = level + 1
    }
    const edgeTones = Object.fromEntries(kids.map((child) => [edgeKey(node.val, child.val), 'frontier']))
    snap(
      node.val,
      kids.length === 0
        ? `${node.val} has no children, so nothing joins the queue.`
        : `Put its children ${kids.map((child) => child.val).join(' and ')} at the back of the queue. They wait behind every node already there.`,
      edgeTones,
      true,
    )
  }
  snap(null, `The queue is empty. Level order: ${levels(root).map((level) => `[${level.join(', ')}]`).join(', ')}. Every node was visited once.`)
  return steps
}

// Profundidade máxima: cada nó espera a resposta dos filhos (pós-ordem).
export function depthSteps() {
  const root = fromLevelOrder(MAIN)
  const layout = layoutTree(root)
  const steps = []
  const stack = []
  const answer = {}
  function snap(current, text, quick = false, edgeTones = {}) {
    const tones = {}
    for (const value of stack) tones[value] = 'frontier'
    for (const value of Object.keys(answer)) tones[value] = 'done'
    if (current !== null) tones[current] = 'current'
    const badges = Object.fromEntries(Object.entries(answer).map(([value, depth]) => [value, `=${depth}`]))
    steps.push({ label: 'maxDepth', layout, tones, badges, edgeTones, quick, count: Object.keys(answer).length, lists: [{ label: 'call stack', items: [...stack], tone: 'amber' }], text })
  }
  snap(null, 'maxDepth asks each node one question: how many nodes are on the longest path from you down to a leaf? A node can only answer after its children answer.')
  function go(node) {
    stack.push(node.val)
    snap(node.val, `Ask ${node.val}. ${childrenText(node)}${node.left || node.right ? ' It waits for their answers.' : ''}`, true)
    const left = node.left ? go(node.left) : 0
    const right = node.right ? go(node.right) : 0
    answer[node.val] = 1 + Math.max(left, right)
    stack.pop()
    const leaf = !node.left && !node.right
    snap(
      node.val,
      leaf
        ? `${node.val} is a leaf: its missing children count as 0, so it answers 1 + max(0, 0) = 1.`
        : `${node.val} gets ${left} from the left and ${right} from the right, so it answers 1 + max(${left}, ${right}) = ${answer[node.val]}.`,
    )
    return answer[node.val]
  }
  const total = go(root)
  snap(null, `The root answers ${total}: the deepest path is 8 → 4 → 6 → 5. Each node was asked once, so the work is O(n).`, false, {
    [edgeKey(8, 4)]: 'special',
    [edgeKey(4, 6)]: 'special',
    [edgeKey(6, 5)]: 'special',
  })
  return steps
}

// Inverter: em cada nó, troca os filhos de lado; o desenho se refaz a cada troca.
export function invertSteps() {
  const root = fromLevelOrder(MAIN)
  const steps = []
  const done = []
  function snap(current, text, quick = false) {
    const tones = {}
    for (const value of done) tones[value] = 'done'
    if (current !== null) tones[current] = 'current'
    steps.push({ label: 'invertTree', layout: layoutTree(root), tones, quick, count: done.length, lists: [{ label: 'level order now', items: levels(root).flat(), tone: 'sky' }], text })
  }
  snap(null, 'Inverting a tree means mirroring it: every left child becomes a right child and the other way around. The trick: at every node, just swap its two children.')
  function go(node) {
    if (!node) return
    const before = [val(node.left), val(node.right)]
    ;[node.left, node.right] = [node.right, node.left]
    done.push(node.val)
    snap(
      node.val,
      before[0] === null && before[1] === null
        ? `${node.val} is a leaf: swapping null with null changes nothing.`
        : `At ${node.val}: swap left (${before[0]}) and right (${before[1]}). The whole subtree moves with each child.`,
      before[0] === null && before[1] === null,
    )
    go(node.left)
    go(node.right)
  }
  go(root)
  snap(null, `Every node was swapped once: the tree is mirrored. Level order went from 8, 4, 12, 2, 6, 14, 5 to ${levels(root).flat().join(', ')}.`)
  return steps
}

// Árvore de busca binária: busca do 5 e o ancestral comum de (2, 5) e (5, 14).
export function bstSteps() {
  const root = fromLevelOrder(MAIN)
  const layout = layoutTree(root)
  const all = preorder(root)
  const steps = []
  const dim = (keep) => Object.fromEntries(all.filter((value) => !keep.includes(value)).map((value) => [value, 'dim']))
  const sorted = inorder(root)
  steps.push({
    label: 'BST rule',
    layout,
    tones: {},
    lists: [{ label: 'inorder', items: sorted, tone: 'emerald' }],
    text: 'Binary search tree rule: for every node, everything in its left subtree is smaller and everything in its right subtree is bigger. Read inorder, the values come out sorted.',
  })
  // Busca do 5: em cada nó, metade do que sobrou fica para trás.
  let node = root
  const path = []
  while (node) {
    path.push(node.val)
    const found = node.val === 5
    const next = found ? null : 5 < node.val ? node.left : node.right
    const keep = []
    ;(function collect(n) {
      if (!n) return
      keep.push(n.val)
      collect(n.left)
      collect(n.right)
    })(found ? node : next)
    const tones = { ...dim([...path, ...keep]) }
    for (const value of path) tones[value] = 'frontier'
    tones[node.val] = found ? 'done' : 'current'
    const edgeTones = {}
    for (let k = 1; k < path.length; k++) edgeTones[edgeKey(path[k - 1], path[k])] = 'active'
    steps.push({
      label: 'search 5',
      layout,
      tones,
      edgeTones,
      count: path.length,
      lists: [{ label: 'path', items: [...path], tone: 'amber' }],
      text: found
        ? `5 === 5: found after looking at ${path.length} nodes, one per level. In a balanced tree that is about log n.`
        : 5 < node.val
          ? `5 < ${node.val}, so 5 can only be on the left. Everything on the right of ${node.val} is ignored.`
          : `5 > ${node.val}, so 5 can only be on the right. Everything on the left of ${node.val} is ignored.`,
    })
    node = next
  }
  // Ancestral comum: desce enquanto p e q estão do mesmo lado.
  for (const [p, q] of [
    [2, 5],
    [5, 14],
  ]) {
    let current = root
    const walk = []
    for (;;) {
      walk.push(current.val)
      const left = p < current.val && q < current.val
      const right = p > current.val && q > current.val
      const tones = { ...dim([...walk, p, q]), [p]: 'special', [q]: 'special' }
      for (const value of walk) tones[value] = 'frontier'
      const edgeTones = {}
      for (let k = 1; k < walk.length; k++) edgeTones[edgeKey(walk[k - 1], walk[k])] = 'active'
      if (!left && !right) tones[current.val] = 'done'
      else tones[current.val] = 'current'
      steps.push({
        label: `lca(${p}, ${q})`,
        layout,
        tones,
        edgeTones,
        count: walk.length,
        lists: [{ label: 'path', items: [...walk], tone: 'amber' }],
        text: left
          ? `Lowest common ancestor of ${p} and ${q}: both are smaller than ${current.val}, so both live on its left. Go left.`
          : right
            ? `Both ${p} and ${q} are bigger than ${current.val}, so both live on its right. Go right.`
            : `${p} and ${q} fall on different sides of ${current.val} (or one of them is ${current.val}). The paths split here, so the answer is ${current.val}.`,
      })
      if (!left && !right) break
      current = left ? current.left : current.right
    }
  }
  return steps
}

// ---------------------------------------------------------------------------
// Laboratório: desafios de múltipla escolha.

export const CHALLENGES = [
  {
    title: 'Preorder on a small tree',
    trace: TRACES.preorderLab,
    question: 'In which order does preorder write the nodes?',
    options: ['1 2 4 5 3', '4 2 5 1 3', '4 5 2 3 1', '1 2 3 4 5'],
    answer: '1 2 4 5 3',
    hint: 'Preorder writes the node first, then goes all the way down the left before the right.',
    explanation: 'node, then the whole left subtree (2, 4, 5), then the right subtree (3).',
  },
  {
    title: 'Postorder on the same tree',
    trace: TRACES.postorderLab,
    question: 'In which order does postorder write the nodes?',
    options: ['4 5 2 3 1', '1 2 4 5 3', '4 2 5 1 3', '5 4 3 2 1'],
    answer: '4 5 2 3 1',
    hint: 'A node is written only after both of its children are finished.',
    explanation: 'the leaves 4 and 5 come first, then their parent 2, then 3, and the root 1 is last.',
  },
  {
    title: 'Level order with a queue',
    trace: TRACES.levelOrderLab,
    question: 'What does levelOrder return?',
    options: ['[[3], [9, 20], [15, 7]]', '[[3], [9], [20, 15, 7]]', '[[3, 9, 20], [15, 7]]', '[3, 9, 20, 15, 7]'],
    answer: '[[3], [9, 20], [15, 7]]',
    hint: 'size freezes how many nodes belong to the current level.',
    explanation: 'one list per level: the root, then its two children, then the two grandchildren under 20.',
  },
  {
    title: 'Maximum depth of a skewed tree',
    trace: TRACES.maxDepthLab,
    question: 'What does maxDepth return?',
    options: ['1', '2', '3', '4'],
    answer: '3',
    hint: 'Count the nodes on the longest path from the root down.',
    explanation: 'the tree is a chain 1 → 2 → 3, so the longest path has 3 nodes.',
  },
  {
    title: 'Lowest common ancestor in a BST',
    trace: TRACES.lcaLab,
    question: 'What is lca(root, 0, 5)?',
    options: ['6', '2', '4', '0'],
    answer: '2',
    hint: 'Walk down while p and q are on the same side. Stop where they split.',
    explanation: 'both are smaller than 6, so go left; at 2, 0 is on the left and 5 is on the right: they split at 2.',
  },
  {
    title: 'Cost of a traversal',
    trace: TRACES.inorderLab,
    question: 'For a tree with n nodes, what is the time complexity of inorder?',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    hint: 'How many times is each node written into out?',
    explanation: 'every node is entered once and does a constant amount of work. The extra space is O(h), the height, for the call stack.',
  },
]
