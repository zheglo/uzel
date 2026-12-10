import { animate } from 'motion';

const HIDDEN = 'translateX(100%)';
const SHOWN = 'translateX(0%)';
const MAX_SCALE = 1.6;

export interface Motion {
  duration: number;
  ease: [number, number, number, number];
  delay?: number;
}

export type HeadingAnimation = ReturnType<typeof animate>;

export interface Heading {
  showText: () => void;
  slideIn: (motion: Motion, lead?: number) => HeadingAnimation;
  slideOut: (motion: Motion) => HeadingAnimation;
  rise: (motion: Motion) => HeadingAnimation;
  settle: () => void;
  headroom: (motion: Motion) => HeadingAnimation;
  settleHeadroom: () => void;
  grow: (motion: Motion) => HeadingAnimation[];
  conceal: (motion: Motion) => HeadingAnimation[];
  reveal: (motion: Motion) => HeadingAnimation[];
  fall: (from: string, motion: Motion) => HeadingAnimation;
  currentTop: () => string;
  follow: () => void;
  finish: () => void;
  clear: () => void;
}

function textMetrics(frame: HTMLElement) {
  const scroll = frame.querySelector<HTMLElement>('[data-frame-scroll]');
  const pad = scroll ? parseFloat(getComputedStyle(scroll).paddingLeft) || 0 : 0;

  return {
    left: frame.offsetLeft + frame.clientLeft + pad,
    top: frame.offsetTop + frame.clientTop + pad,
    width: Math.max(0, frame.clientWidth - pad * 2)
  };
}

export function createHeading(
  box: HTMLElement,
  item: HTMLElement,
  leftPart: HTMLElement,
  frame: HTMLElement
): Heading | null {
  const text = box.querySelector<HTMLElement>('[data-heading-text]');

  if (!text) return null;

  const itemRect = item.getBoundingClientRect();
  const partRect = leftPart.getBoundingClientRect();
  const left = textMetrics(frame).left;
  const homeWidth = Math.max(0, itemRect.left - partRect.left - left);

  box.style.left = `${left}px`;
  box.style.width = `${homeWidth}px`;
  box.style.transformOrigin = 'top left';

  const height = box.offsetHeight;
  const homeTop = itemRect.top - partRect.top + (itemRect.height - height) / 2;

  box.style.top = `${homeTop}px`;

  const scale = () => {
    if (homeWidth === 0) return 1;

    return Math.min(MAX_SCALE, Math.max(1, textMetrics(frame).width / homeWidth));
  };

  const fullHeight = () => box.offsetHeight * scale();

  let grown = false;
  let hidden = false;
  let moving = false;

  // Приводит слой и отступ в рамке к текущему состоянию.
  function sync() {
    const size = fullHeight();

    box.style.transform = `translateY(${hidden ? -size : 0}px) scale(${scale()})`;
    box.style.opacity = hidden ? '0' : '1';
    frame.style.setProperty('--head-height', hidden ? '0px' : `${size}px`);
  }

  function follow() {
    const point = textMetrics(frame);

    box.style.top = `${point.top}px`;
    box.style.left = `${point.left}px`;

    if (grown && !moving) sync();
  }

  return {
    showText() {
      text.style.transform = SHOWN;
    },

    slideIn(motion, lead = 0) {
      if (lead === 0) {
        return animate(text, { transform: [HIDDEN, SHOWN] }, motion);
      }

      const total = motion.duration + lead;

      return animate(
        text,
        { transform: [HIDDEN, HIDDEN, SHOWN] },
        { duration: total, times: [0, lead / total, 1], ease: motion.ease }
      );
    },

    slideOut(motion) {
      return animate(text, { transform: [SHOWN, HIDDEN] }, motion);
    },

    rise(motion) {
      return animate(
        box,
        { top: [`${homeTop}px`, `${textMetrics(frame).top}px`] },
        motion
      );
    },

    settle() {
      const point = textMetrics(frame);

      box.style.top = `${point.top}px`;
      box.style.left = `${point.left}px`;
    },

    headroom(motion) {
      return animate(frame, { '--head-height': ['0px', `${box.offsetHeight}px`] }, motion);
    },

    settleHeadroom() {
      frame.style.setProperty('--head-height', `${box.offsetHeight}px`);
    },

    grow(motion) {
      const size = box.offsetHeight;
      const factor = scale();

      const zoom = animate(
        box,
        { transform: ['scale(1)', `scale(${factor})`] },
        motion
      );

      void zoom.then(() => {
        grown = true;
      });

      return [
        zoom,
        animate(frame, { '--head-height': [`${size}px`, `${size * factor}px`] }, motion)
      ];
    },

    conceal(motion) {
      if (!grown || hidden) return [];

      const size = fullHeight();
      const factor = scale();

      hidden = true;

      const slide = animate(
        box,
        {
          transform: [
            `translateY(0px) scale(${factor})`,
            `translateY(${-size}px) scale(${factor})`
          ],
          opacity: [1, 0]
        },
        motion
      );

      moving = true;

      void slide.then(() => {
        moving = false;
        sync();
      });

      return [
        slide,
        animate(frame, { '--head-height': [`${size}px`, '0px'] }, motion)
      ];
    },

    reveal(motion) {
      if (!grown || !hidden) return [];

      const size = fullHeight();
      const factor = scale();

      hidden = false;

      const slide = animate(
        box,
        {
          transform: [
            `translateY(${-size}px) scale(${factor})`,
            `translateY(0px) scale(${factor})`
          ],
          opacity: [0, 1]
        },
        motion
      );

      moving = true;

      void slide.then(() => {
        moving = false;
        sync();
      });

      return [
        slide,
        animate(frame, { '--head-height': ['0px', `${size}px`] }, motion)
      ];
    },

    fall(from, motion) {
      const factor = grown ? scale() : 1;
      const wasHidden = hidden;

      grown = false;
      moving = false;
      hidden = false;

      return animate(
        box,
        {
          top: [from, `${homeTop}px`],
          transform: [`scale(${factor})`, 'scale(1)'],
          opacity: [wasHidden ? 0 : 1, 1]
        },
        motion
      );
    },

    currentTop() {
      return getComputedStyle(box).top;
    },

    follow,

    finish() {
      grown = true;
      follow();
    },

    clear() {
      grown = false;
      hidden = false;
      box.style.removeProperty('top');
      box.style.removeProperty('left');
      box.style.removeProperty('width');
      box.style.removeProperty('transform');
      box.style.removeProperty('transform-origin');
      box.style.removeProperty('opacity');
      text.style.removeProperty('transform');
      frame.style.removeProperty('--head-height');
    }
  };
}