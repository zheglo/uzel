import { animate, type AnimationSequence } from 'motion';
import type { Attachment } from 'svelte/attachments';

const HIDDEN = '100%';
const SHOWN = '0%';
const GAP = 8;
const STACK_DELAY = 0.12;

const BOUNCES: Array<[height: number, up: number, down: number]> = [
  [28, 0.2, 0.2],
  [14, 0.14, 0.14],
  [6, 0.1, 0.1]
];

interface Options {
  shown: boolean;
  ready?: boolean;
  index?: number;
  photo?: HTMLElement;
  frame?: HTMLElement;
  delay?: number;
}

export function createCardButton({
  shown,
  ready = false,
  index = 0,
  photo,
  frame,
  delay = 0.9
}: Options): Attachment<HTMLElement> {
  return (element) => {
    const mobile = window.matchMedia('(max-width: 900px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return mobile
      ? mobileFlow(element, shown && ready, index, photo, frame, reduced)
      : desktopFlow(element, shown, index, photo, delay + index * STACK_DELAY, reduced);
  };
}

function dropSequence(element: HTMLElement, distance: number) {
  const segments: AnimationSequence = [
    [
      element,
      { '--drop': [`${-distance}px`, '0px'], '--spin': ['-540deg', '0deg'] },
      { duration: 0.65, ease: 'easeIn', at: 0.15 }
    ]
  ];

  BOUNCES.forEach(([height, up, down], step) => {
    const tilt = 14 / 2 ** step;
    const sign = step % 2 === 0 ? 1 : -1;

    segments.push(
      [
        element,
        { '--drop': ['0px', `${-height}px`], '--spin': ['0deg', `${sign * tilt}deg`] },
        { duration: up, ease: 'easeOut' }
      ],
      [
        element,
        { '--drop': [`${-height}px`, '0px'], '--spin': [`${sign * tilt}deg`, '0deg'] },
        { duration: down, ease: 'easeIn' }
      ]
    );
  });

  return animate(segments);
}

function riseIn(element: HTMLElement, distance: number) {
  return animate(
    element,
    { '--drop': [`${distance}px`, '0px'] },
    { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
  );
}

function mobileFlow(
  element: HTMLElement,
  active: boolean,
  index: number,
  photo: HTMLElement | undefined,
  frame: HTMLElement | undefined,
  reduced: boolean
) {
  element.inert = !active;

  if (!active || !photo || !frame) {
    element.style.visibility = 'hidden';
    element.style.setProperty('--drop', '0px');
    element.style.setProperty('--spin', '0deg');
    return;
  }

  const base = element.offsetParent?.getBoundingClientRect();
  if (!base) return;

  const size = element.offsetWidth;
  const frameRect = frame.getBoundingClientRect();

  element.style.top = `${frameRect.top - base.top - size}px`;
  element.style.visibility = 'visible';

  if (reduced) {
    element.style.setProperty('--drop', '0px');
    element.style.setProperty('--spin', '0deg');
    return;
  }

  const fromAbove = index === 0;
  const distance = fromAbove
    ? frameRect.top + GAP
    : window.innerHeight - (frameRect.top - size) + GAP;

  element.style.setProperty('--drop', `${fromAbove ? -distance : distance}px`);
  element.style.setProperty('--spin', fromAbove ? '-540deg' : '0deg');

  const controls = fromAbove ? dropSequence(element, distance) : riseIn(element, distance);

  void controls.then(() => {
    element.style.setProperty('--drop', '0px');
    element.style.setProperty('--spin', '0deg');
  });

  return () => controls.stop();
}

function desktopFlow(
  element: HTMLElement,
  shown: boolean,
  index: number,
  photo: HTMLElement | undefined,
  delay: number,
  reduced: boolean
) {
  const place = () => {
    if (!photo) return;

    const size = element.offsetWidth;

    element.style.left = `${photo.offsetLeft + photo.offsetWidth - size}px`;
    element.style.top = `${photo.offsetTop + photo.offsetHeight + index * (size + GAP)}px`;
  };

  place();

  const resize = new ResizeObserver(place);
  const mutation = new MutationObserver(place);
  const parent = photo?.offsetParent;

  if (photo) {
    resize.observe(photo);
    mutation.observe(photo, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  if (parent instanceof HTMLElement) {
    resize.observe(parent);
    mutation.observe(parent, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  window.addEventListener('resize', place);

  const target = shown ? SHOWN : HIDDEN;
  const from = element.style.getPropertyValue('--slide') || HIDDEN;
  let controls: ReturnType<typeof animate> | undefined;
  let timer: number | undefined;

  element.inert = !shown;

  const finish = () => {
    element.style.setProperty('--slide', target);
    element.style.visibility = shown ? 'visible' : 'hidden';
  };

  if (reduced || from === target) {
    finish();
  } else {
    if (shown) {
      element.style.visibility = 'hidden';
      timer = window.setTimeout(() => {
        element.style.visibility = 'visible';
      }, delay * 1000);
    }

    controls = animate(
      element,
      { '--slide': [from, target] },
      {
        duration: shown ? 0.55 : 0.3,
        delay: shown ? delay : 0,
        ease: shown ? [0.22, 1, 0.36, 1] : [0.4, 0, 1, 1]
      }
    );

    void controls.then(finish);
  }

  return () => {
    window.clearTimeout(timer);
    controls?.stop();
    resize.disconnect();
    mutation.disconnect();
    window.removeEventListener('resize', place);
  };
}