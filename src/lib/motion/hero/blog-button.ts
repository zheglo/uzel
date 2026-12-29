import { animate } from 'motion';
import type { Attachment } from 'svelte/attachments';

const BASE = 58;
const PLATE_W = 430;
const PLATE_H = 58;
const CY = BASE / 2;
const LC = 21; // центр букв в их исходной системе
const PLATE_TOP = CY - PLATE_H / 2;
const PLATE_BOTTOM = CY + PLATE_H / 2;

const STEM_X = 11.71;
const STEM_H = 26;
const BAR_W0 = 16.49;
const BAR_W1 = STEM_H;

const K = 45 / STEM_H;
const B_LEFT = 15;
const TX_B = B_LEFT - STEM_X * K;
const PIVOT_X = B_LEFT + 45 / 2;
const LETTER_H = 45;

const EDGE_GAP = 4;
const B_BAR_RIGHT = B_LEFT + 45;

const TX_G = 180 - B_LEFT;
const TX_G_OVER = PLATE_W - EDGE_GAP - B_BAR_RIGHT;

const L_CENTER_X = 88.82;
const L_CENTER_Y = 41.73 - 8;
const TX_L = L_CENTER_X - PIVOT_X;
const L_DROP = L_CENTER_Y - LC;
const FALL_ANGLE = 45;

const O_CX = 146.5;
const R_OUTER = 22.5;
const R_INNER = 13.5;

const T = {
  morph: [0, 0.45],
  widen: [0.45, 1.15],
  giveBack: [1.15, 1.5],
  moveL: [0.45, 0.95],
  fallL: [0.95, 1.55],
  outerO: [0.7, 1.1],
  innerO: [0.95, 1.3],
  bar: [1.5, 1.85],
  end: 1.85
} as const;

const C = {
  rise: [0, 0.5],
  down: [0.4, 0.95],
  side: [0.95, 1.9],
  frame: [1.5, 2.1],
  text: [2.0, 2.6],
  x: [2.0, 2.4],
  end: 2.6
} as const;

const FULL = T.end + C.end;

interface Geometry {
  left: number;
  right: number;
  bottom: number;
  line: number;
  space: number;
  frameRight: number;
  lineStart: number;
  unit: number;
}

interface Options {
  onopen?: () => void;
  onclose?: () => void;
  onclosed?: () => void;
  onprogress?: (frame: number, text: number) => void;
}

type Ease = (x: number) => number;

const inOut: Ease = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

const out: Ease = (x) => 1 - Math.pow(1 - x, 3);

const backOut: Ease = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const bounceOut: Ease = (x) => {
  const n = 7.5625;
  const d = 2.75;

  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;

  return n * (x -= 2.625 / d) * x + 0.984375;
};

function seg(t: number, [start, end]: readonly [number, number], ease: Ease) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return ease(x);
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const scaleAbout = (k: number) =>
  `translate(0 ${LC}) scale(${k}) translate(0 ${-LC})`;

const FINAL_POSE = `translate(${TX_B} 0) ${scaleAbout(K)}`;

const ring = (cx: number, cy: number, R: number, r: number) => {
  if (R <= 0.01) return '';

  const outerPath =
    `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`;

  if (r <= 0.01) return outerPath;

  return (
    outerPath +
    `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  );
};

function cssPx(expression: string) {
  const probe = document.createElement('div');

  probe.style.cssText =
    `position:fixed;visibility:hidden;pointer-events:none;width:${expression}`;

  document.body.append(probe);

  const width = probe.getBoundingClientRect().width;

  probe.remove();

  return width;
}

export function createBlogButton({
  onopen,
  onclose,
  onclosed,
  onprogress
}: Options = {}): Attachment<HTMLElement> {
  return (button) => {
    const list = <E extends SVGElement>(name: string) =>
      Array.from(button.querySelectorAll<E>(`[data-blog="${name}"]`));

    const set = (elements: Element[], name: string, value: string) => {
      for (const element of elements) element.setAttribute(name, value);
    };

    const svg = button.querySelector<SVGSVGElement>('[data-blog="svg"]');
    const plate = button.querySelector<SVGRectElement>('[data-blog="plate"]');
    const cross = button.querySelector<SVGGElement>('[data-blog="x"]');
    const halo = button.querySelector<SVGPathElement>('[data-blog="ring"]');
    const disc = button.querySelector<SVGCircleElement>('[data-blog="disc"]');

    const lift = list<SVGGElement>('lift');
    const b = list<SVGGElement>('b');
    const bBar = list<SVGRectElement>('b-bar');
    const g = list<SVGGElement>('g');
    const l = list<SVGGElement>('l');
    const o = list<SVGPathElement>('o');

    if (
      !svg ||
      !plate ||
      !cross ||
      [lift, b, bBar, g, l, o].some((group) => group.length !== 2)
    ) {
      console.warn('BlogButton: не найдены элементы анимации.');
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let time = 0;
    let controls: { stop: () => void } | null = null;
    let opened = false;
    let hovering = false;
    let geometry: Geometry | null = null;
    let crossSize = 0;
    let lineShift = 0;
    let lastFrame = 0;
    let lastText = 0;
    let ringDone = false;

    function measure(): Geometry {
      const rect = svg!.getBoundingClientRect();
      const unit = rect.width / BASE || 1;
      const line = cssPx('var(--screen-line-width)') / unit;
      const mobile = window.matchMedia('(max-width: 900px)').matches;

      const rightPx = mobile
        ? cssPx('calc(100% - var(--screen-line-width))')
        : cssPx('calc(var(--screen-split) - var(--screen-line-width))');

      const lineStartPx = cssPx(
        'calc(var(--screen-split) - var(--screen-line-width))'
      );

      return {
        left: -rect.left / unit,
        right: (rightPx - rect.left) / unit,
        bottom: (window.innerHeight - rect.top) / unit,
        line,
        space: rect.top / unit + PLATE_TOP,
        frameRight: (rightPx - rect.left) / unit - line,
        lineStart: (lineStartPx - rect.left) / unit,
        unit,
      };
    }

    function crossFor(current: Geometry) {
      const mobile = window.matchMedia('(max-width: 900px)').matches;
      return current.line * (mobile ? 2 : 1);
    }

    function layoutRing() {
      if (!halo) return;

      const unit = svg!.getBoundingClientRect().width / BASE || 1;
      const sw = 1 / unit;
      const r = BASE / 2 + sw / 2;

      halo.setAttribute('stroke-width', String(sw));
      halo.setAttribute(
        'd',
        `M ${CY - r} ${CY} A ${r} ${r} 0 0 0 ${CY + r} ${CY} A ${r} ${r} 0 0 0 ${CY - r} ${CY}`
      );
    }

    const host = button.closest<HTMLElement>('.hero-blog');

    let ringControls: { stop: () => void } | null = null;
    let ringRun = 0;
    let wasShown = false;

    function resetRing() {
      ringRun += 1;
      ringControls?.stop();
      ringControls = null;

      if (!halo) return;

      halo.style.strokeDashoffset = '1';
      halo.style.strokeOpacity = '0.35';
    }

    function playRing() {
      resetRing();

      if (!halo) return;

      if (reducedMotion.matches) {
        halo.style.strokeDashoffset = '0';
        halo.style.strokeOpacity = '1';
        return;
      }

      const run = ringRun;

      ringControls = animate(0, 1, {
        duration: 0.9,
        delay: 1,
        ease: [0.4, 0, 0.2, 1],
        onUpdate: (value) => {
          if (run !== ringRun || !halo) return;
          halo.style.strokeDashoffset = String(1 - value);
        },
        onComplete: () => {
          if (run !== ringRun || !halo) return;
          halo.style.strokeDashoffset = '0';
          halo.style.strokeOpacity = '1';
          ringDone = true;
          render(time);
        }
      });
    }

    function syncRing() {
      const shown = host?.classList.contains('is-shown') ?? false;

      if (shown === wasShown) return;

      wasShown = shown;

      if (shown) void playRing();
      else resetRing();
    }

    const ringObserver = new MutationObserver(syncRing);

    if (host) {
      ringObserver.observe(host, {
        attributes: true,
        attributeFilter: ['class']
      });

    }

    function render(total: number) {
      const t = Math.min(total, T.end);
      const c = Math.max(0, total - T.end);

      const p1 = seg(t, T.morph, inOut);
      const widen = seg(t, T.widen, inOut);
      const giveBack = seg(t, T.giveBack, inOut);
      const moveL = seg(t, T.moveL, out);
      const fallL = seg(t, T.fallL, bounceOut);
      const bar = seg(t, T.bar, out);

      const rise = seg(c, C.rise, inOut);
      const down = seg(c, C.down, inOut);
      const side = seg(c, C.side, inOut);
      const slide = seg(c, C.x, out);

      const h = PLATE_H;
      const w = h + (PLATE_W - PLATE_H) * widen;

      let x0 = 0;
      let x1 = w;
      let top = PLATE_TOP;
      let bottom = PLATE_BOTTOM;

      if (c > 0 && geometry) {
        bottom = lerp(PLATE_BOTTOM, geometry.bottom, down);
        x0 = lerp(0, geometry.left, side);
        x1 = lerp(PLATE_W, Math.max(PLATE_W, geometry.right), side);
        top = PLATE_TOP;
      }

      const shift =
        c > 0 && geometry ? Math.max(0, x1 - geometry.lineStart) * geometry.unit : 0;

      if (shift !== lineShift) {
        lineShift = shift;

        if (shift) {
          document.documentElement.style.setProperty('--blog-line-shift', `${shift}px`);
        } else {
          document.documentElement.style.removeProperty('--blog-line-shift');
        }
      }

      const frameP = c > 0 ? seg(c, C.frame, out) : 0;
      const textP = c > 0 ? seg(c, C.text, out) : 0;

      if (frameP !== lastFrame || textP !== lastText) {
        lastFrame = frameP;
        lastText = textP;
        onprogress?.(frameP, textP);
      }

      plate!.setAttribute('x', String(x0));
      plate!.setAttribute('y', String(top));
      plate!.setAttribute('width', String(x1 - x0));
      plate!.setAttribute('height', String(bottom - top));
      plate!.setAttribute('rx', String((PLATE_H / 2) * (1 - p1)));

      const riseDistance = geometry ? Math.max(0, geometry.space) : LETTER_H;

      set(lift, 'transform', `translate(0 ${-riseDistance * rise})`);

      set(b, 'transform', FINAL_POSE);
      set(bBar, 'width', String(lerp(BAR_W0, BAR_W1, bar)));

      const copiesVisible = t >= T.widen[0] ? 'visible' : 'hidden';
      set(g, 'visibility', copiesVisible);
      set(l, 'visibility', copiesVisible);

      const dxG = TX_G_OVER * widen + (TX_G - TX_G_OVER) * giveBack;
      set(g, 'transform', `translate(${dxG} 0) ${FINAL_POSE}`);

      set(
        l,
        'transform',
        `translate(${TX_L * moveL} ${L_DROP * fallL}) rotate(${FALL_ANGLE * fallL} ${PIVOT_X} ${LC}) ${FINAL_POSE}`
      );

      halo?.setAttribute('opacity', String(1 - Math.min(1, p1 * 4)));

      if (disc) {
        disc.style.opacity = ringDone ? String(1 - Math.min(1, p1 * 4)) : '0';
      }

      const outer = R_OUTER * Math.max(0, seg(t, T.outerO, backOut));
      const inner = R_INNER * seg(t, T.innerO, out);

      set(o, 'd', ring(O_CX, LC, outer, inner));

      if (c > 0 && geometry && crossSize > 0 && slide > 0) {
        const finalY = PLATE_TOP - crossSize;
        const offset = crossSize * (1 - slide);

        cross!.setAttribute('visibility', 'visible');
        cross!.setAttribute(
          'transform',
          `translate(${geometry.frameRight - crossSize} ${finalY + offset}) scale(${crossSize / 24})`
        );
        cross!.setAttribute('pointer-events', slide > 0.5 ? 'auto' : 'none');
      } else {
        cross!.setAttribute('visibility', 'hidden');
        cross!.setAttribute('pointer-events', 'none');
      }
    }

    function go(target: number, duration: number, done?: () => void) {
      controls?.stop();
      controls = null;

      if (reducedMotion.matches || duration <= 0) {
        time = target;
        render(time);
        done?.();
        return;
      }

      controls = animate(time, target, {
        duration,
        ease: 'linear',
        onUpdate: (value) => {
          time = value;
          render(value);
        },
        onComplete: () => done?.()
      });
    }

    const expand = () => {
      hovering = true;
      if (!opened) go(T.end, T.end - time);
    };

    const collapse = () => {
      hovering = false;
      if (!opened) go(0, time * 0.6);
    };

    const onFocus = () => {
      if (button.matches(':focus-visible')) expand();
    };

    function open() {
      if (opened) return;

      opened = true;
      geometry = measure();
      crossSize = crossFor(geometry);

      button.setAttribute('aria-expanded', 'true');
      onopen?.();

      go(FULL, FULL - time);
    }

    function close() {
      if (!opened) return;

      opened = false;
      button.setAttribute('aria-expanded', 'false');
      onclose?.();

      go(T.end, (time - T.end) * 0.6, () => {
        geometry = null;
        onclosed?.();
        if (!hovering && !button.matches(':focus-visible')) collapse();
      });
    }

    function onClick(event: MouseEvent) {
      const target = event.target;

      if (opened) {
        if (target instanceof Element && target.closest('[data-blog="x"]')) {
          close();
        }
        return;
      }

      open();
    }

    function onKeydown(event: KeyboardEvent) {
      if (event.key === 'Escape' && opened) close();
    }

    function onResize() {
      layoutRing();

      if (!opened) return;

      geometry = measure();

    const mobile = window.matchMedia('(max-width: 900px)').matches;
    crossSize = geometry.line * (mobile ? 2 : 1);

      render(time);
    }


    layoutRing();
    syncRing();
    render(0);
    render(0);

    button.addEventListener('pointerenter', expand);
    button.addEventListener('pointerleave', collapse);
    button.addEventListener('focus', onFocus);
    button.addEventListener('blur', collapse);
    button.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', onResize);

    return () => {
      ringObserver.disconnect();
      resetRing();
      controls?.stop();
      button.removeEventListener('pointerenter', expand);
      button.removeEventListener('pointerleave', collapse);
      button.removeEventListener('focus', onFocus);
      button.removeEventListener('blur', collapse);
      button.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeydown);
      window.removeEventListener('resize', onResize);
      document.documentElement.style.removeProperty('--blog-line-shift');
    };
  };
}