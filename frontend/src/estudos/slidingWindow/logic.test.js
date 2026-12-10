import { describe, expect, it } from 'vitest'
import {
  CHALLENGES,
  compareSteps,
  fixedSteps,
  longestUnique,
  maxProfit,
  maxSum,
  stockSteps,
  TRACES,
  traceSteps,
  variableSteps,
} from './logic.js'

const all = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]
const lastNote = (trace) => traceSteps(trace).at(-1).note

describe('Sliding Window', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of all) {
      const steps = traceSteps(trace)
      expect(steps[0].line, key).toBeNull()
      expect(steps[0].note, key).toBeTruthy()
      expect(steps.length, key).toBeGreaterThan(4)
      expect(steps.length, key).toBeLessThanOrEqual(45)
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(step.note, key).toBeTruthy()
      }
    }
  })

  it('nenhuma linha de código passa de 64 caracteres', () => {
    for (const [key, trace] of all) for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
  })

  it('a janela fixa acha a maior soma de k itens', () => {
    expect(maxSum([2, 1, 5, 1, 3, 2], 3)).toBe(9)
    expect(maxSum([4, 2, 1, 7, 3], 2)).toBe(10)
    expect(lastNote(TRACES.maxSum)).toContain('Return 9')
    const steps = fixedSteps()
    expect(steps.at(-1).best).toBe(9)
    expect(steps.at(-1).count).toBe(9)
    expect(lastNote(TRACES.maxSumBrute)).toContain('4 windows with 12 additions')
  })

  it('a janela variável acha a maior substring sem repetição', () => {
    expect(longestUnique('pwwkew')).toBe(3)
    expect(longestUnique('abcabcbb')).toBe(3)
    expect(longestUnique('abba')).toBe(2)
    expect(longestUnique('')).toBe(0)
    expect(lastNote(TRACES.longestUnique)).toBe('Return 3.')
    const last = variableSteps().at(-1)
    expect(last.count).toBe(3)
    expect(last.text).toContain('"wke"')
  })

  it('compra e venda acha o maior lucro respeitando a ordem dos dias', () => {
    expect(maxProfit([7, 1, 5, 3, 6, 4])).toBe(5)
    expect(maxProfit([7, 6, 4, 3, 1])).toBe(0)
    expect(maxProfit([5, 9, 1])).toBe(4)
    expect(lastNote(TRACES.maxProfit)).toBe('Return 5.')
    expect(stockSteps().at(-1).bestPair).toEqual([1, 4])
  })

  it('a comparação de custo bate com o texto', () => {
    const steps = compareSteps()
    expect(steps.at(-1).brute).toBe(12)
    expect(steps.at(-1).sliding).toBe(9)
    const n = 1_000_000
    const k = 1_000
    expect((n - k + 1) * k).toBeGreaterThan(0.99e9)
    expect(k + 2 * (n - k)).toBeLessThan(2e6)
  })

  it('a resposta de cada desafio do lab está nas opções e confere com a execução', () => {
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
    const trace = (title) => CHALLENGES.find((challenge) => challenge.title === title).trace
    expect(lastNote(trace('Best window of 2'))).toContain('Return 10')
    expect(lastNote(trace('Longest without repeats'))).toBe('Return 2.')
    expect(lastNote(trace('Stock profit'))).toBe('Return 3.')
    expect(lastNote(trace('Count the windows'))).toContain('6 windows')
    const edge = traceSteps(trace('Which edge moves?'))
    expect(edge.find((step) => step.line === 7).note).toContain('left moves')
  })
})
