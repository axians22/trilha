import { describe, expect, it } from 'vitest'
import { binarySearch } from './index.js'
import {
  answerSteps,
  boundarySteps,
  CHALLENGES,
  classicSteps,
  costSteps,
  eatingTrace,
  hoursAt,
  lowerBoundSteps,
  lowerBoundTrace,
  searchTrace,
  sqrtTrace,
  TRACES,
  traceResult,
  traceSteps,
  worstCaseChecks,
} from './logic.js'

const ALL_TRACES = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]

describe('Binary Search', () => {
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
      }
    }
  })

  it('nenhuma linha de código passa de 64 caracteres', () => {
    for (const [key, trace] of ALL_TRACES) for (const line of trace.code) expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(64)
  })

  it('os algoritmos dão a resposta certa', () => {
    expect(traceResult(TRACES.search)).toBe(4)
    expect(traceResult(TRACES.safeSearch)).toBe(4)
    expect(traceResult(searchTrace([1, 3, 5], 6))).toBe(-1)
    expect(traceResult(TRACES.lowerBound)).toBe(3)
    expect(traceResult(lowerBoundTrace([1, 2, 3], 9))).toBe(3)
    expect(traceResult(TRACES.eating)).toBe(4)
    expect(traceResult(eatingTrace([30, 11, 23, 4, 20], 6))).toBe(23)
    expect(hoursAt([3, 6, 7, 11], 4)).toBe(8)
    expect(traceResult(TRACES.checks)).toBe(7)
    expect(traceResult(sqrtTrace(16))).toBe(4)
    expect(traceResult(sqrtTrace(8))).toBe(2)
    expect(worstCaseChecks(1000)).toBe(10)
    expect(worstCaseChecks(1_000_000)).toBe(20)
    expect(worstCaseChecks(8)).toBe(4)
  })

  it('as respostas do lab saem da execução', () => {
    const [missing, counting, first, sqrt, bug] = CHALLENGES
    expect(String(traceResult(missing.trace))).toBe(missing.answer)
    expect(String(traceSteps(counting.trace).filter((step) => step.line === 4).length)).toBe(counting.answer)
    expect(String(traceResult(first.trace))).toBe(first.answer)
    expect(String(traceResult(sqrt.trace))).toBe(sqrt.answer)
    expect(String(traceResult(bug.trace))).toBe(bug.answer)
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
  })

  it('as animações batem com os números do texto', () => {
    const classic = classicSteps()
    expect(classic.at(-1).found).toBe(6)
    expect(classic.at(-1).checks).toBe(3)
    expect(classic.at(-1).text).toContain('after 3 checks')
    expect(classic.at(-1).text).toContain('looked at 7 items')

    const boundary = boundarySteps()
    const results = boundary.filter((step) => step.result !== undefined).map((step) => [step.buggy, step.result])
    expect(results).toEqual([
      [true, -1],
      [false, 4],
    ])

    const lower = lowerBoundSteps()
    expect(lower.at(-1).answer).toBe(3)
    expect(lower.at(-1).text).toContain('after 3 checks')

    const answer = answerSteps()
    expect(answer.at(-1).answer).toBe(4)
    expect(answer.at(-1).tries).toBe(4)
    expect(answer.at(-1).text).toContain('Only 4 speeds were tried, not all 11')

    const cost = costSteps()
    expect(cost.at(-1).checks).toBe(20)
    expect(cost.at(-1).left).toBe(0)
    expect(cost.at(-1).text).toContain('After 20 checks')
  })

  it('o estudo tem ids únicos e descrição curta', () => {
    const ids = binarySearch.sections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(binarySearch.description.length).toBeLessThan(200)
  })
})
