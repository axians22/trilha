import { Cover, Lab, PairSum, Palindrome, Pattern, RemoveDuplicates } from './chapters.jsx'

// Estudo de Two Pointers com animações: cada capítulo tem a explicação, a
// animação da ideia e o código rodando linha a linha; o último é o laboratório.
export const twoPointers = {
  slug: 'two-pointers',
  title: 'Two Pointers',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Dois índices que andam pela lista em vez de um loop dentro de outro: inverter, par com soma alvo, palíndromo e remover duplicados no lugar, com animações e código.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'pattern', page: 1, title: 'The Two-Pointer Pattern', Content: Pattern },
    { id: 'pair-sum', page: 2, title: 'Pair Sum in a Sorted List', Content: PairSum },
    { id: 'palindrome', page: 3, title: 'Valid Palindrome', Content: Palindrome },
    { id: 'remove-duplicates', page: 4, title: 'Removing Duplicates In Place', Content: RemoveDuplicates },
    { id: 'lab', page: 5, title: 'Practice Lab', Content: Lab },
  ],
}
