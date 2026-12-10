import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { trees } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Trees: páginas montam', () => {
  for (const { id, Content } of trees.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
