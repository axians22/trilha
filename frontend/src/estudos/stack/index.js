import { Cover, Lab, NextGreater, Parentheses, What, Where } from './chapters.jsx'

// Estudo de Stack com animações: a pilha e suas operações, parênteses válidos,
// pilha monotônica e onde pilhas aparecem; o último capítulo é o laboratório.
export const stack = {
  slug: 'stack',
  title: 'Stack',
  track: 'dsa',
  paged: true,
  description:
    'Pilha (LIFO) com push, pop e peek em O(1), parênteses válidos, próximo maior com pilha monotônica e onde pilhas aparecem, com animações e laboratório.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'what', page: 1, title: 'What Is a Stack', Content: What },
    { id: 'parentheses', page: 2, title: 'Valid Parentheses', Content: Parentheses },
    { id: 'next-greater', page: 3, title: 'Next Greater Element', Content: NextGreater },
    { id: 'where', page: 4, title: 'Where Stacks Appear', Content: Where },
    { id: 'lab', page: 5, title: 'Practice Lab', Content: Lab },
  ],
}
