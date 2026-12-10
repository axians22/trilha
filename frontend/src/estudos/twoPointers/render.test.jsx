import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { twoPointers } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Two Pointers: páginas montam', () => {
  for (const { id, Content } of twoPointers.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
