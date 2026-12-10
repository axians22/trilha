import { describe, expect, it } from 'vitest'
import {
  binaryTree,
  CHALLENGES,
  combinationsTree,
  growthSteps,
  layoutTree,
  permutationsTree,
  pruningTree,
  subsetsTree,
  TRACES,
  traceSteps,
} from './logic.js'
import { backtracking } from './index.js'

describe('Backtracking', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of Object.entries(TRACES)) {
      const steps = traceSteps(key)
      expect(steps[0].line, key).toBeNull()
      expect(steps.length, key).toBeGreaterThan(8)
      expect(steps.length, key).toBeLessThanOrEqual(46)
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(step.note, key).toBeTruthy()
      }
      for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
    }
  })

  it('os rastreios devolvem as respostas certas', () => {
    expect(traceSteps('binary').at(-1).note).toContain('["00", "01", "10", "11"]')
    expect(traceSteps('subsets').at(-1).vars.out).toBe('[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]')
    expect(traceSteps('permute').at(-1).vars.out).toBe('[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]')
    expect(traceSteps('combine').at(-1).vars.out).toBe('[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]')
    expect(traceSteps('sumSubsets').at(-1).note).toContain('[[1, 4], [2, 3]]')
    expect(traceSteps('countLeaves').at(-1).note).toContain('8 leaves')
    expect(traceSteps('countPerms').at(-1).note).toContain('= 6')
    expect(traceSteps('combineBound').at(-1).vars.out).toBe('[[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]]')
  })

  it('as árvores das animações batem com os textos', () => {
    expect(binaryTree().steps.at(-1).results).toEqual(['"00"', '"01"', '"10"', '"11"'])
    expect(subsetsTree().nodes.length).toBe(8)
    expect(subsetsTree().steps.at(-1).results.length).toBe(8)
    const perms = permutationsTree()
    expect(perms.nodes.length).toBe(16)
    expect(perms.steps.at(-1).results.length).toBe(6)
    expect(combinationsTree().steps.at(-1).results.length).toBe(6)
    const pruned = pruningTree().steps.at(-1)
    expect(pruned.results).toEqual(['[1, 4]', '[2, 3]'])
    expect(pruned.calls).toBe(9)
    expect(pruned.pruned).toBe(4)
    // cada passo desfeito volta ao pai e o fim deixa o caminho vazio
    for (const tree of [binaryTree(), subsetsTree(), perms, combinationsTree()]) {
      expect(tree.steps.at(-1).path).toEqual([])
      for (const step of tree.steps) expect(step.text).toBeTruthy()
    }
  })

  it('o layout cabe no viewBox e põe o pai no meio dos filhos', () => {
    const { nodes, layout } = permutationsTree()
    for (const point of layout.points) {
      expect(point.x).toBeGreaterThanOrEqual(0)
      expect(point.x).toBeLessThanOrEqual(layout.width)
      expect(point.y).toBeLessThanOrEqual(layout.height)
    }
    const root = layoutTree(nodes).points[0]
    expect(root.x).toBeCloseTo(layout.width / 2)
  })

  it('o crescimento: 2ⁿ e n! até n = 8', () => {
    const steps = growthSteps(8)
    expect(steps.at(-2).text).toContain('40,320')
    expect(steps.at(-2).text).toContain('256')
  })

  it('cada desafio tem a resposta entre as opções e o estudo tem páginas em ordem', () => {
    for (const challenge of CHALLENGES) expect(challenge.options).toContain(challenge.answer)
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(4)
    const pages = backtracking.sections.filter((section) => !section.cover).map((section) => section.page)
    expect(pages).toEqual(pages.map((_, index) => index + 1))
    expect(backtracking.description.length).toBeLessThan(200)
  })
})
