import { describe, expect, it } from 'vitest'
import {
  bfsSteps,
  bstSteps,
  CHALLENGES,
  depthSteps,
  dfsSteps,
  fromLevelOrder,
  inorder,
  invertSteps,
  lcaBST,
  levels,
  MAIN,
  maxDepth,
  postorder,
  preorder,
  TRACES,
  traceSteps,
  vocabularySteps,
} from './logic.js'

describe('Trees', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of Object.entries(TRACES)) {
      const steps = traceSteps(key)
      expect(steps[0].line, key).toBeNull()
      expect(steps.length, key).toBeGreaterThan(2)
      expect(steps.length, key).toBeLessThanOrEqual(46)
      expect(steps[1].note, key).toBeTruthy()
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(step.note, key).toBeTruthy()
      }
      for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
    }
  })

  it('os algoritmos acertam na árvore de exemplo', () => {
    const root = fromLevelOrder(MAIN)
    expect(preorder(root)).toEqual([8, 4, 2, 6, 5, 12, 14])
    expect(inorder(root)).toEqual([2, 4, 5, 6, 8, 12, 14])
    expect(postorder(root)).toEqual([2, 5, 6, 4, 14, 12, 8])
    expect(levels(root)).toEqual([[8], [4, 12], [2, 6, 14], [5]])
    expect(maxDepth(root)).toBe(4)
    expect(lcaBST(root, 2, 5)).toBe(4)
    expect(lcaBST(root, 5, 14)).toBe(8)
  })

  it('os rastreios terminam com a resposta certa', () => {
    expect(traceSteps('countLeaves').at(-1).note).toContain('= 3')
    expect(traceSteps('inorder').at(-1).note).toContain('[2, 4, 5, 6, 8, 12, 14]')
    expect(traceSteps('levelOrder').at(-1).note).toContain('[[8], [4, 12], [2, 6, 14], [5]]')
    expect(traceSteps('maxDepth').at(-1).note).toContain('= 4')
    expect(traceSteps('invertTree').at(-1).note).toContain('[4, 7, 2, 3, 1]')
    expect(traceSteps('search').at(-1).note).toContain('after looking at 4 nodes')
    expect(traceSteps('lca').at(-1).note).toContain('return 4')
  })

  it('cada desafio do lab tem a resposta que o código produz', () => {
    const last = (trace) => {
      const notes = []
      trace.run((line, vars, note) => notes.push(note))
      return notes.at(-1)
    }
    const byTitle = Object.fromEntries(CHALLENGES.map((challenge) => [challenge.title, challenge]))
    expect(last(byTitle['Preorder on a small tree'].trace)).toContain('[1, 2, 4, 5, 3]')
    expect(last(byTitle['Postorder on the same tree'].trace)).toContain('[4, 5, 2, 3, 1]')
    expect(last(byTitle['Level order with a queue'].trace)).toContain('[[3], [9, 20], [15, 7]]')
    expect(last(byTitle['Maximum depth of a skewed tree'].trace)).toContain('= 3')
    expect(last(byTitle['Lowest common ancestor in a BST'].trace)).toContain('return 2')
    for (const challenge of CHALLENGES) {
      expect(challenge.options, challenge.title).toContain(challenge.answer)
      expect(challenge.trace.code, challenge.title).toBeTruthy()
    }
  })

  it('as animações batem com os números do texto', () => {
    expect(vocabularySteps().length).toBeGreaterThan(4)
    expect(dfsSteps('preorder').at(-1).lists[1].items).toEqual([8, 4, 2, 6, 5, 12, 14])
    expect(dfsSteps('inorder').at(-1).lists[1].items).toEqual([2, 4, 5, 6, 8, 12, 14])
    expect(dfsSteps('postorder').at(-1).lists[1].items).toEqual([2, 5, 6, 4, 14, 12, 8])
    expect(bfsSteps().at(-1).lists[1].items).toEqual([8, 4, 12, 2, 6, 14, 5])
    expect(depthSteps().at(-1).badges[8]).toBe('=4')
    expect(invertSteps().at(-1).lists[0].items).toEqual([8, 12, 4, 14, 6, 2, 5])
    expect(bstSteps().filter((step) => step.label === 'search 5').length).toBe(4)
  })
})
