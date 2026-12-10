import { Counting, Cover, Duplicates, Lab, TradeOff, TwoSum, What } from './chapters.jsx'

// Estudo de Hash Map e Set com animações: cada capítulo tem a explicação, a
// animação da ideia e o código rodando linha a linha; o último é o laboratório.
export const hashMap = {
  slug: 'hash-map-and-set',
  title: 'Hash Map and Set',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Como um hash map acha uma chave em O(1): hash, baldes e colisões, contagem de frequências, duplicados com set e Two Sum, com animações e código linha a linha.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'what', page: 1, title: 'What a Hash Map Is', Content: What },
    { id: 'counting', page: 2, title: 'Counting Frequencies', Content: Counting },
    { id: 'duplicates', page: 3, title: 'Finding Duplicates', Content: Duplicates },
    { id: 'two-sum', page: 4, title: 'Two Sum', Content: TwoSum },
    { id: 'trade-off', page: 5, title: 'Time vs. Space', Content: TradeOff },
    { id: 'lab', page: 6, title: 'Practice Lab', Content: Lab },
  ],
}
