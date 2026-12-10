import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { bigO } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Big O: páginas montam', () => {
  for (const { id, Content } of bigO.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
