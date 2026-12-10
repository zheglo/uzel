import { animate } from 'motion';

const WIDE_QUERY = '(min-width: 901px)';
const REACHED = 0.92;
const CREEP_DURATION = 6;

// Фото, которые уже загружались в этой сессии.
const seen = new Set<string>();

export function watchPhotoLoad(box: HTMLElement, id: string) {
  const noop = () => {};

  if (seen.has(id)) return noop;
  if (!window.matchMedia(WIDE_QUERY).matches) return noop;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return noop;

  const svg = box.querySelector<SVGSVGElement>('[data-photo-ring]');
  const circle = svg?.querySelector<SVGCircleElement>('circle');
  const img = box.querySelector<HTMLImageElement>('img');

  if (!svg || !circle || !img) return noop;

  if (img.complete) {
    if (img.naturalWidth > 0) seen.add(id);

    return noop;
  }

  const stroke = 100 / (box.offsetWidth || 100);

  circle.setAttribute('stroke-width', String(stroke));
  circle.setAttribute('r', String(50 - stroke / 2));
  circle.style.strokeDashoffset = '1';
  svg.style.opacity = '1';
  box.style.setProperty('--photo-border', 'transparent');

  const creep = animate(
    circle,
    { strokeDashoffset: [1, 1 - REACHED] },
    { duration: CREEP_DURATION, ease: 'easeOut' }
  );

  let done = false;

  async function finish(ok: boolean) {
    if (done || !svg || !circle) return;

    done = true;

    const current = parseFloat(getComputedStyle(circle).strokeDashoffset) || 0;

    creep.stop();

    if (ok) {
      seen.add(id);

      await animate(
        circle,
        { strokeDashoffset: [current, 0] },
        { duration: 0.1, ease: 'easeOut' }
      );
    }

    box.style.removeProperty('--photo-border');

    await animate(svg, { opacity: [1, 0] }, { duration: 0.1, delay: ok ? 0.1 : 0 });
  }

  const onLoad = () => void finish(true);
  const onError = () => void finish(false);

  img.addEventListener('load', onLoad, { once: true });
  img.addEventListener('error', onError, { once: true });

  return () => {
    img.removeEventListener('load', onLoad);
    img.removeEventListener('error', onError);
    creep.stop();
    svg.style.opacity = '0';
    box.style.removeProperty('--photo-border');
  };
}