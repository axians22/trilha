import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { linkedList } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Linked List: páginas montam', () => {
  for (const { id, Content } of linkedList.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
