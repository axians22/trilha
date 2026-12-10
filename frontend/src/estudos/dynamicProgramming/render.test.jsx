import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { dynamicProgramming } from './index.js'

// Monta cada página do estudo (no estado inicial) para pegar erros de render.
describe('Dynamic Programming: páginas montam', () => {
  for (const { id, Content } of dynamicProgramming.sections) {
    it(id, () => {
      expect(renderToString(<Content />).length).toBeGreaterThan(100)
    })
  }
})
