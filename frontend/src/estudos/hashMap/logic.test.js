import { describe, expect, it } from 'vitest'
import {
  bucketSteps,
  buildBuckets,
  CHALLENGES,
  countSteps,
  duplicateSteps,
  hashOf,
  TRACES,
  traceSteps,
  tradeoffSteps,
  twoSum,
  twoSumSteps,
} from './logic.js'

const all = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]

describe('Hash Map e Set', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of all) {
      const steps = traceSteps(trace)
      expect(steps[0].line, key).toBeNull()
      expect(steps[0].note, key).toBeTruthy()
      expect(steps.length, key).toBeGreaterThan(4)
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

  it('o hash da animação manda bee para o balde do dog (colisão)', () => {
    expect(hashOf('bee', 7)).toBe(6)
    expect(hashOf('dog', 7)).toBe(6)
    expect(buildBuckets()[6].map(([key]) => key)).toEqual(['dog', 'bee'])
    expect(traceSteps(TRACES.get).at(-1).note).toContain('return 2')
    expect(bucketSteps().filter((step) => step.collision).length).toBe(1)
  })

  it('a contagem e os repetidos dão o resultado certo', () => {
    expect(traceSteps(TRACES.countWords).at(-1).note).toContain('"red" 3, "blue" 2, "green" 1')
    expect(countSteps().at(-1).text).toContain('"red", with 3')
    expect(duplicateSteps().at(-1).hit).toBe(8)
    expect(duplicateSteps().at(-1).count).toBe(5)
    expect(traceSteps(TRACES.hasDuplicate).at(-1).note).toContain('Return true')
  })

  it('Two Sum devolve os índices certos nos dois jeitos', () => {
    expect(twoSum([3, 8, 4, 11, 6], 10)).toEqual([2, 4])
    expect(twoSum([5, 2, 8, 3], 11)).toEqual([2, 3])
    expect(twoSum([1, 2], 10)).toEqual([])
    expect(twoSumSteps().at(-1).answer).toEqual([2, 4])
    expect(traceSteps(TRACES.twoSum).at(-1).note).toContain('Return [2, 4]')
    expect(traceSteps(TRACES.twoSumBrute).at(-1).note).toContain('after 9 checks')
  })

  it('a animação de custo bate com o texto', () => {
    const steps = tradeoffSteps()
    expect(steps.filter((step) => step.mode === 'brute').at(-1).count).toBe(9)
    expect(steps.at(-2).count).toBe(5)
    expect(steps.at(-2).memory).toBe(4)
    expect((10000 * 9999) / 2).toBeCloseTo(50e6, -6)
  })

  it('a resposta de cada desafio do lab está nas opções e confere com a execução', () => {
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
    const last = (title) => traceSteps(CHALLENGES.find((challenge) => challenge.title === title).trace).at(-1).note
    expect(last('Count the letters')).toContain('"a" 3')
    expect(last('Two Sum with a map')).toContain('Return [2, 3]')
    expect(last('First repeated letter')).toContain('return "b"')
    expect(last('Brute force pairs')).toContain('after 6 checks')
  })
})
