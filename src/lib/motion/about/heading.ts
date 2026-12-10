import { animate } from 'motion';

const HIDDEN = 'translateX(100%)';
const SHOWN = 'translateX(0%)';

interface Motion {
  duration: number;
  ease: [number, number, number, number];
  delay?: number;
}

type Animation = ReturnType<typeof animate>;

export interface Heading {
  showText: () => void;
  slideIn: (motion: Motion, lead?: number) => Animation;
  slideOut: (motion: Motion) => Animation;
  rise: (motion: Motion) => Animation;
  fall: (from: string, motion: Motion) => Animation;
  currentTop: () => string;
  follow: () => void;
  headroom: (motion: Motion) => Animation;
  applyHeadroom: () => void;
  clear: () => void;
}

function textPoint(frame: HTMLElement) {
  const scroll = frame.querySelector<HTMLElement>('[data-frame-scroll]');
  const pad = scroll ? parseFloat(getComputedStyle(scroll).paddingLeft) || 0 : 0;

  return {
    left: frame.offsetLeft + frame.clientLeft + pad,
    top: frame.offsetTop + frame.clientTop + pad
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
  const left = textPoint(frame).left;
  const width = Math.max(0, itemRect.left - partRect.left - left);

  box.style.left = `${left}px`;
  box.style.width = `${width}px`;

  const height = box.offsetHeight;
  const homeTop = itemRect.top - partRect.top + (itemRect.height - height) / 2;

  box.style.top = `${homeTop}px`;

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
        { top: [`${homeTop}px`, `${textPoint(frame).top}px`] },
        motion
      );
    },

    fall(from, motion) {
      return animate(box, { top: [from, `${homeTop}px`] }, motion);
    },

    currentTop() {
      return getComputedStyle(box).top;
    },

    follow() {
      const point = textPoint(frame);

      box.style.top = `${point.top}px`;
      box.style.left = `${point.left}px`;
    },

    headroom(motion) {
      return animate(frame, { '--head-height': ['0px', `${height}px`] }, motion);
    },

    applyHeadroom() {
      frame.style.setProperty('--head-height', `${height}px`);
    },

    clear() {
      box.style.removeProperty('top');
      box.style.removeProperty('left');
      box.style.removeProperty('width');
      text.style.removeProperty('transform');
      frame.style.removeProperty('--head-height');
    }
  };
}