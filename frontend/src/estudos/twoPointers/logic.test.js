import { describe, expect, it } from 'vitest'
import {
  CHALLENGES,
  isPalindrome,
  pairSum,
  pairSumSteps,
  palindromeSteps,
  removeDuplicates,
  removeSteps,
  reverseSteps,
  TRACES,
  traceSteps,
} from './logic.js'

const all = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]
const lastNote = (trace) => traceSteps(trace).at(-1).note

describe('Two Pointers', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of all) {
      const steps = traceSteps(trace)
      expect(steps[0].line, key).toBeNull()
      expect(steps[0].note, key).toBeTruthy()
      expect(steps.length, key).toBeGreaterThan(4)
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(trace.code[step.line].trim(), key).not.toBe('')
        expect(step.note, key).toBeTruthy()
      }
    }
  })

  it('nenhuma linha de código passa de 64 caracteres', () => {
    for (const [key, trace] of all) for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
  })

  it('inverter troca as pontas: stream vira maerts em 3 trocas', () => {
    expect(lastNote(TRACES.reverse)).toContain('["m", "a", "e", "r", "t", "s"]')
    expect(reverseSteps().at(-1).count).toBe(3)
    expect(reverseSteps().at(-1).list.join('')).toBe('maerts')
  })

  it('o par com soma alvo acha os índices certos', () => {
    expect(pairSum([1, 3, 4, 6, 8, 11], 10)).toEqual([2, 3])
    expect(pairSum([2, 4, 5, 7, 9], 12)).toEqual([2, 3])
    expect(pairSum([1, 3, 5], 100)).toEqual([])
    expect(lastNote(TRACES.pairSum)).toContain('return [2, 3]')
    const steps = pairSumSteps()
    expect(steps.at(-1).found).toBe(true)
    expect(steps.at(-1).count).toBe(5)
  })

  it('o palíndromo ignora caixa e pontuação', () => {
    expect(isPalindrome('Taco cat!')).toBe(true)
    expect(isPalindrome('race a car')).toBe(false)
    expect(isPalindrome('A man, a plan, a canal: Panama')).toBe(true)
    expect(isPalindrome('.,')).toBe(true)
    expect(lastNote(TRACES.palindrome)).toContain('return true')
    expect(palindromeSteps().at(-1).count).toBe(4)
    expect(palindromeSteps().at(-1).skipped).toEqual([8, 4])
  })

  it('remover duplicados deixa os únicos na frente', () => {
    expect(removeDuplicates([1, 1, 2, 3, 3, 4])).toEqual({ length: 4, nums: [1, 2, 3, 4, 3, 4] })
    expect(removeDuplicates([0, 0, 1, 1, 1, 2]).length).toBe(3)
    expect(lastNote(TRACES.removeDuplicates)).toContain('Return slow + 1 = 4')
    expect(removeSteps().at(-1).count).toBe(4)
  })

  it('a resposta de cada desafio do lab está nas opções e confere com a execução', () => {
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
    const trace = (title) => CHALLENGES.find((challenge) => challenge.title === title).trace
    expect(lastNote(trace('Pair with a target sum'))).toContain('return [2, 3]')
    expect(traceSteps(trace('Which pointer moves?')).find((step) => step.line === 7).note).toContain('right moves')
    expect(lastNote(trace('A palindrome?'))).toContain('return false')
    expect(lastNote(trace('Remove duplicates'))).toContain('= 3')
  })
})
