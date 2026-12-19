import { animate } from 'motion';
import { tick } from 'svelte';
import { destroyText } from '#lib/motion/hero/destroy-text.ts';

const VIEWBOX_WIDTH = 726;
const LIFT_UNITS = 36;
const GROW_SECONDS = 1.4;
const VERTICAL_MARGIN = 0.03;
const OVERSIZE = 1.05;

const HOLD_BASE_SECONDS = 0.8;
const HOLD_PER_CHAR_SECONDS = 0.025;
const HOLD_MAX_SECONDS = 4;

function wait(seconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));
}

type Options = {
  count: number;
  setIndex: (index: number) => void;
};

export function createCaptionLoop({ count, setIndex }: Options) {
  return (skull: HTMLElement) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroLeft = skull.parentElement;
    const line = skull.closest('section')?.querySelector<HTMLElement>('[data-hero-line]');

    if (!heroLeft || !line) return;

    let active = true;
    let busy = false;
    const running: { stop: () => void }[] = [];

    function track<T extends { stop: () => void }>(control: T) {
      running.push(control);

      return control;
    }

    function measure(caption: HTMLElement) {
      const left = heroLeft!.getBoundingClientRect().left;
      const right = line!.getBoundingClientRect().left;
      const rect = caption.getBoundingClientRect();

      const maxHeight = window.innerHeight * (1 - VERTICAL_MARGIN * 2);
      const scale = Math.min(
        (right - left) / caption.offsetWidth * OVERSIZE,
        maxHeight / caption.offsetHeight
      );

      const half = (caption.offsetHeight * scale) / 2;
      const margin = window.innerHeight * VERTICAL_MARGIN;
      const centerY = rect.top + rect.height / 2;
      const clampedY = Math.min(
        window.innerHeight - half - margin,
        Math.max(half + margin, centerY)
      );

      return {
        scale,
        x: (left + right) / 2 - (rect.left + rect.width / 2),
        y: clampedY - centerY
      };
    }
    async function showPhrase() {
      await tick();

      const top = skull.querySelector<HTMLElement>('[data-skull-top]');
      const caption = skull.querySelector<HTMLElement>('[data-caption]');

      if (!top || !caption || !active) return false;

      const lift = (skull.clientWidth / VIEWBOX_WIDTH) * LIFT_UNITS;
      const target = measure(caption);

      const growth = track(
        animate(
          caption,
          {
            opacity: [0, 1],
            scale: [0, target.scale],
            x: [0, target.x],
            y: [0, target.y]
          },
          { duration: GROW_SECONDS, ease: [0.16, 1, 0.3, 1] }
        )
      );

      const lifting = (async () => {
        await track(animate(top, { y: -lift }, { duration: 0.12, ease: 'easeOut' }));
        await wait(0.15);

        if (!active) return;

        await track(animate(top, { y: 0 }, { duration: 0.25, ease: 'easeInOut' }));
      })();

       await Promise.all([growth, lifting]);

        if (!active) return false;

        const chars = Array.from(
          caption.querySelectorAll<HTMLElement>('[data-char]')
        );

        await wait(
          Math.min(
            HOLD_MAX_SECONDS,
            HOLD_BASE_SECONDS + chars.length * HOLD_PER_CHAR_SECONDS
          )
        );

        if (!active) return false;

        await destroyText(chars);

      return active;
    }

    async function play() {
      if (busy || !active) return;

      busy = true;

      for (let phrase = 0; phrase < count; phrase += 1) {
        if (phrase > 0) setIndex(phrase);

        const completed = await showPhrase();

        if (!completed) break;
      }

      if (!active) return;

      setIndex(0);
      busy = false;
    }

    function onClick(event: MouseEvent) {
      if ((event.target as Element).closest('.part')) void play();
    }

    skull.addEventListener('click', onClick);
    void play();

    return () => {
      active = false;
      skull.removeEventListener('click', onClick);

      for (const control of running) control.stop();
    };
  };
}