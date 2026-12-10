import { Cover, Fixed, Lab, Stock, Variable, WhyLinear } from './chapters.jsx'

// Estudo de Sliding Window com animações: cada capítulo tem a explicação, a
// animação da ideia e o código rodando linha a linha; o último é o laboratório.
export const slidingWindow = {
  slug: 'sliding-window',
  title: 'Sliding Window',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Uma janela que desliza pela lista em vez de recalcular cada trecho: soma máxima de k itens, maior substring sem repetição e compra e venda de ações, em O(n).',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'fixed', page: 1, title: 'Fixed-Size Window', Content: Fixed },
    { id: 'variable', page: 2, title: 'Variable Window: Longest Substring', Content: Variable },
    { id: 'stock', page: 3, title: 'Best Time to Buy and Sell Stock', Content: Stock },
    { id: 'why-linear', page: 4, title: 'Why It Is O(n)', Content: WhyLinear },
    { id: 'lab', page: 5, title: 'Practice Lab', Content: Lab },
  ],
}
