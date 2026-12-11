import { animate, stagger } from 'motion';

function random(range: number) {
  return (Math.random() - 0.5) * 2 * range;
}

export function destroyText(chars: HTMLElement[]) {
  const delay = stagger(0.015, { from: 'random' });

  return Promise.all(
    chars.map((char, index) =>
      animate(
        char,
        {
          x: random(320),
          y: random(320),
          rotate: random(720),
          scale: 0,
          opacity: 0,
          filter: 'blur(6px)'
        },
        { duration: 0.6, ease: 'easeIn', delay: delay(index, chars.length) }
      )
    )
  );
}