import {
  ArraysStrings,
  Comparing,
  Constant,
  Cover,
  Exponential,
  Lab,
  Linear,
  Linearithmic,
  Logarithmic,
  Quadratic,
  Space,
  What,
} from './chapters.jsx'

// Estudo de Big O com animações: cada capítulo tem a explicação, a animação da
// ideia e o código rodando linha a linha; o último é o laboratório de prática.
// Inclui custo de memória e o custo de percorrer e inverter arrays e strings.
export const bigO = {
  slug: 'big-o-notation',
  title: 'Big O, Arrays and Strings',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Como tempo e memória crescem com a entrada, do O(1) ao O(2ⁿ), e quanto custa percorrer e inverter arrays e strings, com animações, código linha a linha e laboratório.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'what', page: 1, title: 'What Big O Measures', Content: What },
    { id: 'constant', page: 2, title: 'O(1): Constant Time', Content: Constant },
    { id: 'logarithmic', page: 3, title: 'O(log n): Logarithmic Time', Content: Logarithmic },
    { id: 'linear', page: 4, title: 'O(n): Linear Time', Content: Linear },
    { id: 'linearithmic', page: 5, title: 'O(n log n): Linearithmic Time', Content: Linearithmic },
    { id: 'quadratic', page: 6, title: 'O(n²): Quadratic Time', Content: Quadratic },
    { id: 'exponential', page: 7, title: 'O(2ⁿ): Exponential Time', Content: Exponential },
    { id: 'space', page: 8, title: 'Space Complexity', Content: Space },
    { id: 'arrays-strings', page: 9, title: 'Arrays and Strings', Content: ArraysStrings },
    { id: 'comparing', page: 10, title: 'Comparing the Classes', Content: Comparing },
    { id: 'lab', page: 11, title: 'Practice Lab', Content: Lab },
  ],
}
