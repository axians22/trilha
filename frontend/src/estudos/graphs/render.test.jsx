import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { graphs } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Graphs: páginas montam', () => {
  for (const { id, Content } of graphs.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
