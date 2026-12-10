import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { slidingWindow } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Sliding Window: páginas montam', () => {
  for (const { id, Content } of slidingWindow.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
