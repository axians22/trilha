import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { heap } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Heap: páginas montam', () => {
  for (const { id, Content } of heap.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
