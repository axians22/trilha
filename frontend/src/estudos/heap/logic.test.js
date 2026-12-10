import { describe, expect, it } from 'vitest'
import {
  CHALLENGES,
  heapLayout,
  isMinHeap,
  kthSteps,
  LISTS,
  MAX_SHAPE,
  mergeSteps,
  MinHeap,
  popSteps,
  pushSteps,
  SHAPE,
  shapeSteps,
  STREAM,
  topKSteps,
  TRACES,
  traceSteps,
} from './logic.js'

const lastNote = (trace) => {
  const notes = []
  trace.run((line, vars, note) => notes.push(note))
  return notes.at(-1)
}

describe('Heap', () => {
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

  it('o MinHeap devolve os valores em ordem', () => {
    const heap = new MinHeap()
    for (const value of [7, 3, 9, 1, 4, 1, 8]) {
      heap.push(value)
      expect(isMinHeap(heap.data)).toBe(true)
    }
    const out = []
    while (heap.size() > 0) out.push(heap.pop())
    expect(out).toEqual([1, 1, 3, 4, 7, 8, 9])
    expect(isMinHeap(SHAPE)).toBe(true)
    expect(isMinHeap(MAX_SHAPE.map((value) => -value))).toBe(true)
    expect(heapLayout(7).pos.length).toBe(7)
  })

  it('os rastreios terminam com a resposta certa', () => {
    expect(lastNote(TRACES.isMinHeap)).toContain('return true')
    expect(lastNote(TRACES.push)).toContain('[1, 5, 2, 9, 6, 8, 3]')
    expect(lastNote(TRACES.pop)).toContain('Return 1. heap = [2, 5, 3, 9, 6, 8]')
    expect(lastNote(TRACES.topK)).toContain('[7, 8, 9]')
    expect(lastNote(TRACES.kthLargest)).toContain('Answers: [4, 5, 5, 8, 8]')
    expect(lastNote(TRACES.mergeK)).toContain('[1, 2, 3, 4, 5, 6, 7, 8]')
  })

  it('cada desafio do lab tem a resposta que o código produz', () => {
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
    const byTitle = Object.fromEntries(CHALLENGES.map((challenge) => [challenge.title, challenge]))
    expect(lastNote(byTitle['Push 0 into a min-heap'].trace)).toContain(byTitle['Push 0 into a min-heap'].answer)
    expect(lastNote(byTitle['Pop from a min-heap'].trace)).toContain(byTitle['Pop from a min-heap'].answer)
    expect(lastNote(byTitle['Kth largest in an array'].trace)).toContain(`= ${byTitle['Kth largest in an array'].answer}`)
    expect(lastNote(byTitle['Kth largest in a stream'].trace)).toContain(`Return the top, ${byTitle['Kth largest in a stream'].answer}`)
    expect(lastNote(byTitle['Is it a min-heap?'].trace)).toContain('a[3] = 1 is smaller than its parent 3')
    // O desafio de custo: 0 sobe do último nível até a raiz, 3 trocas para 8 itens.
    expect(traceSteps('costLab').filter((step) => step.note.startsWith('Swap')).length).toBe(3)
  })

  it('as animações batem com os números do texto', () => {
    expect(shapeSteps().length).toBe(8)
    expect(pushSteps().at(-1).heap).toEqual([1, 5, 2, 9, 6, 8, 3])
    expect(pushSteps().at(-1).count).toBe(2)
    expect(popSteps().at(-1).heap).toEqual([2, 5, 3, 9, 6, 8])
    expect(popSteps().at(-1).count).toBe(1)
    expect([...topKSteps().at(-1).heap].sort((a, b) => a - b)).toEqual([...STREAM].sort((a, b) => b - a).slice(0, 3).reverse())
    expect(kthSteps().at(-1).answers).toEqual([4, 5, 5, 8, 8])
    expect(mergeSteps().at(-1).out).toEqual(LISTS.flat().sort((a, b) => a - b))
  })
})
