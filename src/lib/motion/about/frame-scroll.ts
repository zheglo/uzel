import type { HeadingAnimation } from '#lib/motion/about/heading.ts';

const THRESHOLD = 8;

interface Actions {
  hide: () => HeadingAnimation[];
  show: () => HeadingAnimation[];
}

export function watchFrameScroll(
  scroller: HTMLElement,
  actions: Actions,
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
      void run(actions.hide());
    } else if (travel < -THRESHOLD || top <= 0) {
      travel = 0;
      void run(actions.show());
    }
  }

  scroller.addEventListener('scroll', onScroll, { passive: true });

  return () => scroller.removeEventListener('scroll', onScroll);
}