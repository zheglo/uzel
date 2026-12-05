import type { Attachment } from 'svelte/attachments';

const MIN_SIZE = 12;
const STEPS = 12;

// Подбирает наибольший font-size, при котором текст помещается в блок по высоте.
export const fitText: Attachment<HTMLElement> = (element) => {
  let frame = 0;

  const fit = () => {
    let low = MIN_SIZE;
    let high = Math.max(MIN_SIZE, element.clientHeight);

    for (let step = 0; step < STEPS; step += 1) {
      const middle = (low + high) / 2;

      element.style.fontSize = `${middle}px`;

      if (element.scrollHeight > element.clientHeight) {
        high = middle;
      } else {
        low = middle;
      }
    }

    element.style.fontSize = `${low}px`;
  };

  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fit);
  };

  const observer = new ResizeObserver(schedule);

  observer.observe(element);
  void document.fonts.ready.then(schedule);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
};