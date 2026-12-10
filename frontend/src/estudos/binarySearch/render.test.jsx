import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { binarySearch } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Binary Search: páginas montam', () => {
  for (const { id, Content } of binarySearch.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
