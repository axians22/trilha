import { createElement, type ComponentType } from 'react';
import { backtracking } from './backtracking/index.js';
import { bigO } from './bigO/index.js';
import { binarySearch } from './binarySearch/index.js';
import { DSA_ICONS } from './dsa/icons.jsx';
import { dynamicProgramming } from './dynamicProgramming/index.js';
import { graphs } from './graphs/index.js';
import { hashMap } from './hashMap/index.js';
import { heap } from './heap/index.js';
import { linkedList } from './linkedList/index.js';
import { slidingWindow } from './slidingWindow/index.js';
import { stack } from './stack/index.js';
import { trees } from './trees/index.js';
import { twoPointers } from './twoPointers/index.js';

/**
 * Os 12 estudos de Data Structures & Algorithms, copiados do roadpath em 2026-12-09 (a cópia daqui tem vida própria).
 * O conteúdo dos estudos é em inglês, como lá; a moldura das telas é em português.
 */

export interface StudySection {
  id: string;
  title: string;
  page?: number;
  cover?: boolean;
  Content: ComponentType;
}

export interface Study {
  slug: string;
  title: string;
  description: string;
  sections: StudySection[];
}

/** Ícone de cada estudo (SVG, no traço dos ícones do roadpath), pelo slug. */
export function StudyIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = (DSA_ICONS as Record<string, ComponentType<{ className?: string }>>)[slug];
  return Icon ? createElement(Icon, { className }) : null;
}

export interface Video {
  id: string;
  title: string;
  channel: string;
  duration: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  studies: Study[];
}

const ALL = [
  bigO,
  hashMap,
  twoPointers,
  slidingWindow,
  stack,
  binarySearch,
  linkedList,
  trees,
  graphs,
  heap,
  backtracking,
  dynamicProgramming,
] as Study[];

export const STUDIES: Study[] = ALL;

export function findStudy(slug: string | undefined): Study | undefined {
  return STUDIES.find((study) => study.slug === slug);
}

const bySlug = (slugs: string[]): Study[] =>
  slugs.map((slug) => {
    const study = findStudy(slug);
    if (!study) throw new Error(`Estudo desconhecido: ${slug}`);
    return study;
  });

/** A ordem do currículo: cada módulo lista os estudos na ordem em que devem ser feitos. */
export const MODULES: Module[] = [
  {
    id: 'fundamentos',
    title: 'Foundations',
    description: 'Custo de tempo e espaço, arrays e strings, e o hash map, que aparece em quase toda solução.',
    studies: bySlug(['big-o-notation', 'hash-map-and-set']),
  },
  {
    id: 'padroes',
    title: 'Patterns',
    description: 'Os padrões que resolvem a maioria das perguntas de arrays e strings.',
    studies: bySlug(['two-pointers', 'sliding-window', 'stack', 'binary-search']),
  },
  {
    id: 'estruturas',
    title: 'Data Structures',
    description: 'Lista ligada, árvores, grafos e heap: como percorrer e quando usar cada uma.',
    studies: bySlug(['linked-list', 'trees', 'graphs', 'heap']),
  },
  {
    id: 'tecnicas',
    title: 'Techniques',
    description: 'Testar todas as opções com backtracking e reaproveitar resultados com programação dinâmica.',
    studies: bySlug(['backtracking', 'dynamic-programming']),
  },
];

/** Um vídeo do NeetCode por estudo (ids e durações conferidos no YouTube em dez/2026). */
export const VIDEOS: Record<string, Video> = {
  'big-o-notation': {
    id: 'BgLTDT03QtU',
    title: 'Big-O Notation - For Coding Interviews',
    channel: 'NeetCode',
    duration: '20:37',
  },
  'hash-map-and-set': {
    id: 'KLlXCFG5TnA',
    title: 'Two Sum - Leetcode 1 - HashMap',
    channel: 'NeetCode',
    duration: '8:26',
  },
  'two-pointers': {
    id: 'jJXJ16kPFWg',
    title: 'Valid Palindrome - Leetcode 125',
    channel: 'NeetCode',
    duration: '14:58',
  },
  'sliding-window': {
    id: '1pkOgXD63yU',
    title: 'Best Time to Buy and Sell Stock - Sliding Window',
    channel: 'NeetCode',
    duration: '8:45',
  },
  stack: {
    id: 'WTzjTskDFMg',
    title: 'Valid Parentheses - Stack - Leetcode 20',
    channel: 'NeetCode',
    duration: '10:43',
  },
  'binary-search': {
    id: 's4DPM8ct1pI',
    title: 'Binary Search - Leetcode 704',
    channel: 'NeetCode',
    duration: '9:39',
  },
  'linked-list': {
    id: 'G0_I-ZF0S38',
    title: 'Reverse Linked List - Leetcode 206',
    channel: 'NeetCode',
    duration: '11:07',
  },
  trees: {
    id: 'OnSn2XEQ4MY',
    title: 'Invert Binary Tree - Depth First Search',
    channel: 'NeetCode',
    duration: '3:54',
  },
  graphs: {
    id: 'pV2kpPD66nE',
    title: 'Number of Islands - Leetcode 200',
    channel: 'NeetCode',
    duration: '11:41',
  },
  heap: {
    id: 'hOjcdrqMoQ8',
    title: 'Kth Largest Element in a Stream - Heap',
    channel: 'NeetCode',
    duration: '11:17',
  },
  backtracking: {
    id: 'REOH22Xwdkk',
    title: 'Subsets - Backtracking - Leetcode 78',
    channel: 'NeetCode',
    duration: '8:47',
  },
  'dynamic-programming': {
    id: 'Y0lT9Fck7qI',
    title: 'Climbing Stairs - Dynamic Programming',
    channel: 'NeetCode',
    duration: '18:07',
  },
};
