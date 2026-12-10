import { describe, expect, it } from 'vitest'
import { stack } from './index.js'
import {
  callStackSteps,
  CHALLENGES,
  formatValue,
  isValidTrace,
  nextGreaterSteps,
  nextGreaterTrace,
  opsSteps,
  parenSteps,
  TRACES,
  traceResult,
  traceSteps,
} from './logic.js'

const ALL_TRACES = [...Object.entries(TRACES), ...CHALLENGES.map((challenge) => [challenge.title, challenge.trace])]

describe('Stack', () => {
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
    expect(traceResult(TRACES.basics)).toEqual([3, 9])
    expect(traceResult(TRACES.isValid)).toBe(true)
    expect(traceResult(isValidTrace('{[()]}'))).toBe(true)
    expect(traceResult(isValidTrace('([)]'))).toBe(false)
    expect(traceResult(isValidTrace('(('))).toBe(false)
    expect(traceResult(isValidTrace(')'))).toBe(false)
    expect(traceResult(TRACES.nextGreater)).toEqual([5, 5, -1, 4, -1])
    expect(traceResult(nextGreaterTrace([5, 4, 3, 2, 1]))).toEqual([-1, -1, -1, -1, -1])
    expect(traceResult(TRACES.browse)).toBe('news')
  })

  it('as respostas do lab saem da execução', () => {
    const [mismatch, ops, small, , unclosed, back] = CHALLENGES
    expect(String(traceResult(mismatch.trace))).toBe(mismatch.answer)
    expect(String(traceResult(ops.trace))).toBe(ops.answer)
    expect(formatValue(traceResult(small.trace))).toBe(small.answer)
    expect(traceSteps(unclosed.trace).at(-1).items.stack.length).toBe(Number(unclosed.answer))
    expect(formatValue(traceResult(back.trace))).toBe(back.answer)
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
  })

  it('as animações batem com os números do texto', () => {
    const ops = opsSteps()
    expect(ops.at(-1).count).toBe(7)
    expect(ops.at(-1).items).toEqual([3, 9])
    expect(ops.at(-1).text).toContain('7 operations')

    const parens = parenSteps()
    const verdicts = parens.filter((step) => step.verdict !== undefined).map((step) => step.verdict)
    expect(verdicts).toEqual([true, false])

    const greater = nextGreaterSteps()
    const last = greater.at(-1)
    expect(last.answer).toEqual([5, 5, -1, 4, -1])
    expect(last.pushes).toBe(5)
    expect(last.pops).toBe(3)
    expect(last.text).toContain('5 pushes and 3 pops')
    expect(last.text).toContain('[5, 5, -1, 4, -1]')

    const calls = callStackSteps()
    expect(Math.max(...calls.map((step) => step.frames.length))).toBe(3)
    expect(calls.at(-1).result).toBe(6)
  })

  it('o estudo tem ids únicos e descrição curta', () => {
    const ids = stack.sections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(stack.description.length).toBeLessThan(200)
  })
})
