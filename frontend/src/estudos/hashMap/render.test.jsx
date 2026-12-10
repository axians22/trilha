import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { hashMap } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Hash Map e Set: páginas montam', () => {
  for (const { id, Content } of hashMap.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
