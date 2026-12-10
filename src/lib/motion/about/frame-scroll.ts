import type { Heading, HeadingAnimation, Motion } from '#lib/motion/about/heading.ts';

const THRESHOLD = 8;

export function watchFrameScroll(
  scroller: HTMLElement,
  heading: Heading,
  motion: Motion,
  canRun: () => boolean
) {
  let last = scroller.scrollTop;
  let travel = 0;
  let busy = false;

  async function run(list: HeadingAnimation[]) {
    if (list.length === 0) return;

    busy = true;

    try {
      await Promise.all(list);
    } catch {
      // отменено закрытием
    }

    busy = false;
    last = scroller.scrollTop;
    travel = 0;
  }

  function onScroll() {
    const top = scroller.scrollTop;

    if (busy || !canRun()) {
      last = top;
      travel = 0;
      return;
    }

    const diff = top - last;

    last = top;

    if (diff === 0) return;

    if (Math.sign(diff) !== Math.sign(travel)) travel = 0;

    travel += diff;

    if (travel > THRESHOLD) {
      travel = 0;
      void run(heading.conceal(motion));
    } else if (travel < -THRESHOLD || top <= 0) {
      travel = 0;
      void run(heading.reveal(motion));
    }
  }

  scroller.addEventListener('scroll', onScroll, { passive: true });

  return () => scroller.removeEventListener('scroll', onScroll);
}