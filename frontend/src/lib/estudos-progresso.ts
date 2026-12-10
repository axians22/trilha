import { useSyncExternalStore } from 'react';

/**
 * Tópicos concluídos dos estudos de DSA, guardados neste navegador (sem backend). Chave de cada tópico:
 * `slug/seção`. Com o armazenamento bloqueado, vale enquanto a página estiver aberta.
 */
const KEY = 'trilha-estudos-concluidos';
const listeners = new Set<() => void>();
let cache: Set<string> | null = null;

function load(): Set<string> {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    cache = new Set(Array.isArray(saved) ? saved.filter((item): item is string => typeof item === 'string') : []);
  } catch {
    cache = new Set();
  }
  return cache;
}

export const topicKey = (slug: string, section: string) => `${slug}/${section}`;

export function toggleTopic(slug: string, section: string): void {
  const next = new Set(load());
  const key = topicKey(slug, section);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    // armazenamento bloqueado: fica só nesta página
  }
  listeners.forEach((notify) => notify());
}

/** Só para os testes: esquece o que estava em memória. */
export function resetTopicsCache(): void {
  cache = null;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

const EMPTY = new Set<string>();

export const useDoneTopics = (): Set<string> => useSyncExternalStore(subscribe, load, () => EMPTY);

interface Study {
  slug: string;
  sections: { id: string; cover?: boolean }[];
}

export interface Progress {
  completed: number;
  total: number;
  percent: number;
  complete: boolean;
}

function summary(completed: number, total: number): Progress {
  // Arredonda para baixo: 100% só quando tudo foi concluído.
  return { completed, total, percent: total ? Math.floor((completed / total) * 100) : 0, complete: total > 0 && completed === total };
}

const topics = (study: Study) => study.sections.filter((section) => !section.cover);

export function studyProgress(study: Study, done: Set<string>): Progress {
  const list = topics(study);
  return summary(list.filter(({ id }) => done.has(topicKey(study.slug, id))).length, list.length);
}

export function groupProgress(studies: Study[], done: Set<string>): Progress {
  const parts = studies.map((study) => studyProgress(study, done));
  return summary(
    parts.reduce((sum, part) => sum + part.completed, 0),
    parts.reduce((sum, part) => sum + part.total, 0),
  );
}

/** Primeiro tópico ainda não concluído, na ordem dos estudos. */
export function nextTopic<T extends Study>(studies: T[], done: Set<string>): { study: T; section: string } | null {
  for (const study of studies) {
    const section = topics(study).find(({ id }) => !done.has(topicKey(study.slug, id)));
    if (section) return { study, section: section.id };
  }
  return null;
}
