import type { Poem } from './types.ts';

const modules = import.meta.glob<{ default: Poem }>('./poems/*.ts', {
  eager: true
});

export const poems: readonly Poem[] = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, module]) => module.default);

export function pickPoemIndex(current: number): number {
  if (poems.length < 2) return 0;

  let next = current;

  while (next === current) {
    next = Math.floor(Math.random() * poems.length);
  }

  return next;
}

export type { Poem, Stanza } from './types.ts';