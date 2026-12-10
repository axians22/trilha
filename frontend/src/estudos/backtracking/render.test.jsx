import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { backtracking } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Backtracking: páginas montam', () => {
  for (const { id, Content } of backtracking.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
