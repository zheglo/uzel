import type { Component } from 'svelte';
import Video1 from './Video1.svelte';
import ThreeLetters from './ThreeLetters.svelte';
import Lorelei from './Lorelei.svelte';
import Sexlsd from './Sexlsd.svelte';

export const backgrounds: Component[] = [Video1, ThreeLetters, Lorelei, Sexlsd];

let last = -1;

export function pickBackground(): Component {
  if (backgrounds.length === 1) return backgrounds[0];

  let i: number;
  do {
    i = Math.floor(Math.random() * backgrounds.length);
  } while (i === last);

  last = i;
  return backgrounds[i];
}