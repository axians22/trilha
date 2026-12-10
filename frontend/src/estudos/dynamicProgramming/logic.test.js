import { describe, expect, it } from 'vitest'
import {
  CHALLENGES,
  fibTableSteps,
  fibTree,
  gridSteps,
  knapsackSteps,
  robSteps,
  stairsSteps,
  TRACES,
  traceSteps,
} from './logic.js'
import { dynamicProgramming } from './index.js'

describe('Dynamic Programming', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of Object.entries(TRACES)) {
      const steps = traceSteps(key)
      expect(steps[0].line, key).toBeNull()
      expect(steps.length, key).toBeGreaterThan(5)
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
    expect(traceSteps('naiveFib').at(-1).note).toContain('after 9 calls')
    expect(traceSteps('memoFib').at(-1).note).toContain('Only 9 calls')
    expect(traceSteps('tableFib').at(-1).note).toContain('dp[5] = 5')
    expect(traceSteps('climbStairs').at(-1).note).toContain('dp[5] = 8')
    expect(traceSteps('knapsack').at(-1).note).toContain('= 22')
    expect(traceSteps('minPathSum').at(-1).note).toContain('= 7')
    expect(traceSteps('rob').at(-1).note).toContain('Return 12')
    expect(traceSteps('stairs3').at(-1).note).toContain('= 7')
    expect(traceSteps('uniquePaths').at(-1).note).toContain('Return 6')
    expect(traceSteps('memoCalls').at(-1).note).toContain('7 calls')
    expect(traceSteps('knapSmall').at(-1).note).toContain('= 7')
  })

  it('a árvore sem memo tem 15 chamadas e 9 repetidas; com memo, 9 chamadas', () => {
    const naive = fibTree(5)
    expect(naive.steps.at(-1).calls).toBe(15)
    expect(naive.steps.at(-1).repeats).toBe(9)
    const memo = fibTree(5, { memo: true })
    expect(memo.steps.at(-1).calls).toBe(9)
    expect(memo.nodes.filter((node) => node.hit).map((node) => node.n)).toEqual([2, 3])
    expect(memo.steps.at(-1).memo).toEqual([
      [2, 1],
      [3, 2],
      [4, 3],
      [5, 5],
    ])
    for (const step of [...naive.steps, ...memo.steps]) expect(step.text).toBeTruthy()
  })

  it('as tabelas das animações batem com os textos', () => {
    expect(fibTableSteps(5).at(-1).formula).toBe('fib(5) = dp[5] = 5')
    expect(stairsSteps(5).at(-1).cells.map((cell) => cell.value)).toEqual([1, 1, 2, 3, 5, 8])
    const knap = knapsackSteps()
    expect(knap.best).toBe(22)
    expect(knap.taken).toEqual(['B', 'C'])
    // uma foto por célula (3 itens × 5 capacidades), mais a abertura e o fechamento
    expect(knap.steps.length).toBe(17)
    const last = knap.steps.at(-1).grid
    expect(last[3].map((cell) => cell.value)).toEqual([0, 6, 10, 16, 18, 22])
    const grid = gridSteps()
    expect(grid.best).toBe(7)
    expect(grid.path).toEqual([
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ])
    expect(robSteps().at(-1).cells.map((cell) => cell.value)).toEqual([2, 7, 11, 11, 12])
  })

  it('cada desafio tem a resposta entre as opções e o estudo tem páginas em ordem', () => {
    for (const challenge of CHALLENGES) expect(challenge.options).toContain(challenge.answer)
    const pages = dynamicProgramming.sections.filter((section) => !section.cover).map((section) => section.page)
    expect(pages).toEqual(pages.map((_, index) => index + 1))
    expect(dynamicProgramming.description.length).toBeLessThan(200)
  })
})
