import { describe, expect, it } from 'vitest'
import {
  arraySteps,
  exponentialSteps,
  logSteps,
  opsCount,
  pairs,
  PRACTICE,
  quadraticSteps,
  spaceSteps,
  TRACES,
  traceSteps,
} from './complexity.js'

describe('Big O', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of Object.entries(TRACES)) {
      const steps = traceSteps(key)
      expect(steps[0].line, key).toBeNull()
      expect(steps.length, key).toBeGreaterThan(2)
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(step.note, key).toBeTruthy()
      }
    }
  })

  it('a busca binária acha o 23 na posição 5 em 2 rodadas', () => {
    const notes = traceSteps('binarySearch').map((step) => step.note)
    expect(notes.at(-1)).toContain('return 5')
    expect(notes.filter((note) => note.startsWith('mid =')).length).toBe(2)
  })

  it('o merge sort devolve a lista ordenada', () => {
    expect(traceSteps('mergeSort').at(-1).note).toContain('[1, 2, 4, 5]')
  })

  it('cada desafio do lab cresce no ritmo da resposta', () => {
    const answers = Object.fromEntries(PRACTICE.map((challenge) => [challenge.trace, challenge.answer]))
    expect(opsCount('lastItem', 16)).toBe(opsCount('lastItem', 4))
    expect(opsCount('sum', 16) / opsCount('sum', 8)).toBe(2)
    expect(opsCount('halvings', 16)).toBe(4)
    expect(opsCount('hasDuplicate', 4)).toBe(6)
    expect(opsCount('fib', 6) / opsCount('fib', 5)).toBeGreaterThan(1.5)
    expect(Object.keys(answers).every((trace) => trace in TRACES)).toBe(true)
  })

  it('as animações batem com os números do texto', () => {
    expect(pairs(6).length).toBe(15)
    expect(pairs(12).length).toBe(66)
    expect(quadraticSteps().at(-1).count).toBe(66)
    expect(logSteps().at(-1).count).toBe(4)
    expect(exponentialSteps().at(-1).count).toBe(64)
  })

  it('nenhuma linha de código passa de 64 caracteres', () => {
    for (const [key, trace] of Object.entries(TRACES)) {
      for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
    }
  })

  it('a recursão empilha 5 chamadas e soma 10', () => {
    const steps = traceSteps('sumTo')
    expect(Math.max(...steps.slice(1).map((step) => Number(step.vars.depth)))).toBe(4)
    expect(steps.at(-1).note).toContain('return 10')
  })

  it('inverter no lugar e inverter a string dão o resultado certo', () => {
    expect(traceSteps('reverseInPlace').at(-1).note).toContain('[5, 4, 3, 2, 1]')
    expect(traceSteps('reverseInPlace').filter((step) => step.line === 4).length).toBe(2)
    expect(traceSteps('reverseString').at(-1).note).toContain('"olleh"')
    expect(traceSteps('buildReversed').at(-1).note).toContain('[4, 3, 2, 1]')
  })

  it('os novos desafios crescem como n e como n²', () => {
    expect(opsCount('reverseInPlace', 16) / opsCount('reverseInPlace', 8)).toBe(2)
    expect(opsCount('buildReversed', 4)).toBe(10)
    expect(opsCount('buildReversed', 16) / opsCount('buildReversed', 8)).toBeGreaterThan(3.5)
    expect(PRACTICE.length).toBe(8)
  })

  it('a animação de memória: 2 caixas no laço, 8 na cópia, 5 chamadas na pilha', () => {
    const steps = spaceSteps()
    const max = (scene) => Math.max(...steps.filter((step) => step.scene === scene).map((step) => step.count))
    expect(max('loop')).toBe(2)
    expect(max('copy')).toBe(8)
    expect(max('stack')).toBe(5)
    expect(steps.at(-1).stack).toEqual([])
    for (const step of steps) expect(step.text).toBeTruthy()
  })

  it('a animação do array: 4 deslocamentos para inserir, 6 para remover e 3 trocas para inverter', () => {
    const steps = arraySteps()
    const insert = steps.filter((step) => step.label === 'insert at 2')
    expect(insert.at(-1).count).toBe(5)
    expect(insert.at(-1).cells.map((cell) => cell.value).slice(0, 7)).toEqual([10, 20, 25, 30, 40, 50, 60])
    expect(steps.filter((step) => step.label === 'remove at 0').at(-1).count).toBe(6)
    const last = steps.at(-1)
    expect(last.count).toBe(3)
    expect(last.cells.map((cell) => cell.value).slice(0, 6)).toEqual([60, 50, 40, 30, 25, 20])
  })
})
