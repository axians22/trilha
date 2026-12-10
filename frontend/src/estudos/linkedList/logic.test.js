import { describe, expect, it } from 'vitest'
import { linkedList } from './index.js'
import {
  buildList,
  CHALLENGES,
  cycleSteps,
  cycleTrace,
  formatValue,
  frontSteps,
  middleSteps,
  middleTrace,
  reverseSteps,
  reverseTrace,
  toArray,
  TRACES,
  traceResult,
  traceSteps,
} from './logic.js'

const ALL_TRACES = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]

describe('Linked List', () => {
  it('todo rastreio roda, fica dentro do código e começa parado', () => {
    for (const [key, trace] of ALL_TRACES) {
      const steps = traceSteps(trace)
      expect(steps[0].line, key).toBeNull()
      expect(steps.length, key).toBeGreaterThan(5)
      expect(steps.length, key).toBeLessThanOrEqual(45)
      for (const step of steps.slice(1)) {
        expect(step.line, key).toBeGreaterThanOrEqual(0)
        expect(step.line, key).toBeLessThan(trace.code.length)
        expect(step.note, key).toBeTruthy()
        // O painel mostra valores legíveis, nunca objetos aninhados.
        for (const value of Object.values(step.vars)) expect(value, key).not.toContain('next:')
      }
    }
  })

  it('nenhuma linha de código passa de 64 caracteres', () => {
    for (const [key, trace] of ALL_TRACES) for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
  })

  it('a lista monta e para no ciclo', () => {
    expect(toArray(buildList([1, 2, 3]))).toEqual([1, 2, 3])
    expect(toArray(buildList([1, 2, 3, 4], 1))).toEqual([1, 2, 3, 4])
    expect(toArray(null)).toEqual([])
  })

  it('os algoritmos dão a resposta certa', () => {
    expect(traceResult(TRACES.getAt)).toBe(30)
    expect(traceResult(TRACES.reverse)).toEqual([4, 3, 2, 1])
    expect(traceResult(TRACES.middle)).toBe(3)
    expect(traceResult(middleTrace([1, 2]))).toBe(2)
    expect(traceResult(TRACES.cycle)).toBe(true)
    expect(traceResult(cycleTrace([1, 2, 3], null))).toBe(false)
    expect(traceResult(reverseTrace([9]))).toEqual([9])
  })

  it('as respostas do lab saem da execução', () => {
    const [reverse, middle, ends, walk, memory] = CHALLENGES
    expect(formatValue(traceResult(reverse.trace))).toBe(reverse.answer)
    expect(String(traceResult(middle.trace))).toBe(middle.answer)
    expect(String(traceResult(ends.trace))).toBe(ends.answer)
    expect(String(traceSteps(walk.trace).filter((step) => step.line === 4).length)).toBe(walk.answer)
    expect(traceResult(memory.trace)).toBe(true)
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
  })

  it('as animações batem com os números do texto', () => {
    const front = frontSteps()
    expect(Math.max(...front.map((step) => step.arrayMoves))).toBe(4)
    expect(Math.max(...front.map((step) => step.listWrites))).toBe(2)
    expect(front.at(-1).list.found).toBe(3)
    for (const step of front) expect(step.list.gaps.length).toBe(step.list.nodes.length + 1)

    const reverse = reverseSteps()
    expect(reverse.at(-1).flipped).toBe(4)
    expect(reverse.at(-1).gaps).toEqual(['left', 'left', 'left', 'left', 'none'])
    expect(reverse.at(-1).text).toContain('4 → 3 → 2 → 1 → null')

    const middle = middleSteps()
    expect(middle.at(-1).found).toBe(3)
    expect(middle.at(-1).rounds).toBe(2)
    expect(middle.at(-1).text).toContain('After 2 rounds slow is on 3')

    const cycle = cycleSteps()
    const meeting = cycle.find((step) => step.met)
    expect(meeting.rounds).toBe(4)
    expect(meeting.slow).toBe(meeting.fast)
    expect(meeting.text).toContain('after 4 rounds')
  })

  it('o estudo tem ids únicos e descrição curta', () => {
    const ids = linkedList.sections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(linkedList.description.length).toBeLessThan(200)
  })
})
