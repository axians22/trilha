import { describe, expect, it } from 'vitest'
import {
  adjacencySteps,
  bfsOrder,
  buildGraph,
  CHALLENGES,
  componentsOf,
  componentSteps,
  countIslands,
  dfsOrder,
  distances,
  graphBfsSteps,
  graphDfsSteps,
  ISLANDS,
  ISLANDS_LAB_GRID,
  ISLANDS_TRACE_GRID,
  islandSteps,
  LAB,
  MAIN,
  SPLIT,
  TRACES,
  traceSteps,
} from './logic.js'

const lastNote = (trace) => {
  const notes = []
  trace.run((line, vars, note) => notes.push(note))
  return notes.at(-1)
}

describe('Graphs', () => {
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

  it('os algoritmos acertam nos grafos de exemplo', () => {
    const graph = buildGraph(MAIN.n, MAIN.edges)
    expect(graph).toEqual([[1, 2], [0, 3], [0, 3, 4], [1, 2, 5], [2, 5], [3, 4]])
    expect(bfsOrder(graph, 0)).toEqual([0, 1, 2, 3, 4, 5])
    expect(dfsOrder(graph, 0)).toEqual([0, 1, 3, 2, 4, 5])
    expect(distances(graph, 0).dist).toEqual([0, 1, 1, 2, 2, 3])
    expect(componentsOf(buildGraph(SPLIT.n, SPLIT.edges)).length).toBe(3)
    expect(countIslands(ISLANDS)).toBe(3)
    expect(countIslands(ISLANDS_TRACE_GRID)).toBe(2)
    expect(countIslands(ISLANDS_LAB_GRID)).toBe(3)
  })

  it('os rastreios terminam com a resposta certa', () => {
    expect(lastNote(TRACES.buildGraph)).toContain('14 entries')
    expect(lastNote(TRACES.bfs)).toContain('[0, 1, 2, 3, 4, 5]')
    expect(lastNote(TRACES.dfs)).toContain('[0, 1, 3, 2, 4, 5]')
    expect(lastNote(TRACES.shortestPath)).toContain('return 3')
    expect(lastNote(TRACES.numIslands)).toContain('Return 2')
    expect(lastNote(TRACES.countComponents)).toContain('Return 3')
  })

  it('cada desafio do lab tem a resposta que o código produz', () => {
    const lab = buildGraph(LAB.n, LAB.edges)
    const byTitle = Object.fromEntries(CHALLENGES.map((challenge) => [challenge.title, challenge]))
    expect(bfsOrder(lab, 0).join(' ')).toBe(byTitle['BFS order'].answer)
    expect(dfsOrder(lab, 0).join(' ')).toBe(byTitle['DFS order'].answer)
    expect(String(distances(lab, 2).dist[4])).toBe(byTitle['Shortest path'].answer)
    expect(lastNote(byTitle['Islands on a diagonal'].trace)).toContain(`Return ${byTitle['Islands on a diagonal'].answer}`)
    expect(lastNote(byTitle['Counting components'].trace)).toContain(`Return ${byTitle['Counting components'].answer}`)
    for (const challenge of CHALLENGES) expect(challenge.options, challenge.title).toContain(challenge.answer)
  })

  it('as animações batem com os números do texto', () => {
    expect(adjacencySteps().at(-3).rows.flat().length).toBe(14)
    expect(adjacencySteps().at(-1).rows.flat().length).toBe(7)
    expect(graphBfsSteps().at(-1).lists[2].items).toEqual([0, 1, 2, 3, 4, 5])
    expect(graphBfsSteps(true).at(-1).lists[0].items).toEqual([0, 1, 3, 5])
    expect(graphDfsSteps().at(-1).lists[1].items).toEqual([0, 1, 3, 2, 4, 5])
    expect(componentSteps().at(-1).count).toBe(3)
    expect(islandSteps().at(-1).count).toBe(3)
    // O texto do erro comum: o DFS chega no 4 por 0 → 1 → 3 → 2 → 4.
    expect(dfsOrder(buildGraph(MAIN.n, MAIN.edges), 0).slice(0, 5)).toEqual([0, 1, 3, 2, 4])
  })
})
