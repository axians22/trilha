import { Cover, HeapArray, KthStream, Lab, MergeK, Pop, Push, TopK } from './chapters.jsx'

// Estudo de heap com animações: a árvore guardada num array, push e pop, top k,
// k-ésimo maior num fluxo e juntar k listas; o último capítulo é o laboratório.
export const heap = {
  slug: 'heap',
  title: 'Heap',
  track: 'dsa',
  // Uma página por vez (capa, capítulos e lab), com anterior/próximo.
  paged: true,
  description:
    'Heap mínimo e máximo guardado num array: push e pop em O(log n), os k maiores, o k-ésimo maior num fluxo e juntar k listas ordenadas, com animações.',
  sections: [
    { id: 'cover', title: 'Cover', Content: Cover, cover: true },
    { id: 'heap-array', page: 1, title: 'A Tree Stored in an Array', Content: HeapArray },
    { id: 'push', page: 2, title: 'Push and Sift-Up', Content: Push },
    { id: 'pop', page: 3, title: 'Pop and Sift-Down', Content: Pop },
    { id: 'top-k', page: 4, title: 'Top K Largest with a Min-Heap', Content: TopK },
    { id: 'kth-stream', page: 5, title: 'Kth Largest in a Stream', Content: KthStream },
    { id: 'merge-k', page: 6, title: 'Merge K Sorted Lists', Content: MergeK },
    { id: 'lab', page: 7, title: 'Practice Lab', Content: Lab },
  ],
}
