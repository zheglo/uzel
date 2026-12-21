import { animate } from 'motion';

type Controls = ReturnType<typeof animate>;

const PAUSE_MS = 1800;
const BG = ['#FF7BAC', '#9E005D'];
const OVERSHOOT = 25;

export function animatePravolevo(root: HTMLElement) {
  const left = root.querySelector<SVGSVGElement>('[data-side="left"]')!;
  const right = root.querySelector<SVGSVGElement>('[data-side="right"]')!;

  const q = <T extends SVGGraphicsElement>(s: string) => left.querySelector<T>(s)!;
  const r = <T extends SVGGraphicsElement>(s: string) =>
    right.querySelector<T>(`[data-r="${s}"]`)!;
  const g = (name: string) => q(`[data-g="${name}"]`);
  const box = (name: string) => g(name).getBBox();

  const spin = q('[data-spin]');
  const dash = q<SVGRectElement>('[data-dash]');
  const main = q('[data-main]');
  const pro = q('[data-pro]');
  const dotGroup = q('[data-dotgroup]');
  const dot = g('dot');
  const comma = g('comma');
  const p2El = g('p2');
  const excl = g('excl');

  const bg = r('bg');
  const tyler = r('tyler');
  const boneH = r('bone-h');
  const boneV = r('bone-v');

  const p1 = box('p1');
  const rb = box('r1');
  const o = box('o1');
  const l = box('l');
  const p2 = box('p2');
  const all = main.getBBox();

  const thickness = l.width;
  const dashW = o.width * 1.6;
  const space = o.width * 0.45;
  const shift = dashW + space;
  const hop = rb.height * 0.6;

  dash.setAttribute('x', String(p1.x));
  dash.setAttribute('y', String(rb.y + rb.height / 2 - thickness / 2));
  dash.setAttribute('width', String(dashW));
  dash.setAttribute('height', String(thickness));

  const fill = (el: SVGElement, origin: string) => {
    el.style.transformBox = 'fill-box';
    el.style.transformOrigin = origin;
  };

  const bowlY = ((rb.y + rb.height / 2 - p2.y) / p2.height) * 100;

  fill(dash, '0% 50%');
  fill(p2El, `50% ${bowlY}%`);
  fill(excl, '50% 100%');
  fill(boneV, '50% 50%');

  spin.style.transformBox = 'view-box';
  spin.style.transformOrigin = `${all.x + all.width / 2}px ${all.y + all.height / 2}px`;

  const running = new Set<Controls>();
  const timers = new Set<number>();
  let alive = true;
  let colorIndex = 0;

  const play = async (
    el: Element,
    keyframes: Parameters<typeof animate>[1],
    options: Parameters<typeof animate>[2]
  ) => {
    if (!alive) return;
    const controls = animate(el, keyframes, options);
    running.add(controls);
    await controls;
    running.delete(controls);
  };

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });

  const toComma = () => {
    dot.style.opacity = '0';
    comma.style.opacity = '1';
  };
  const toDot = () => {
    comma.style.opacity = '0';
    dot.style.opacity = '1';
  };

  const hopOf = async (el: Element, height: number, up: number, down: number) => {
    await play(el, { y: -height }, { duration: up, ease: 'easeOut' });
    await play(el, { y: 0 }, { duration: down, ease: 'easeIn' });
  };

  function boneTravel() {
    const scale = right.getScreenCTM()?.a || 1;
    const area = right.getBoundingClientRect();
    const bone = boneH.getBoundingClientRect();

    return {
      toRight: (area.right - bone.right) / scale,
      toLeft: (area.left - bone.left) / scale
    };
  }

  async function bones() {
    const { toRight, toLeft } = boneTravel();

    const horizontal = (async () => {
      await play(boneH, { x: toRight }, { duration: 0.35, ease: 'easeInOut' });
      await play(boneH, { x: toLeft }, { duration: 0.4, ease: 'easeInOut' });
      await play(boneH, { x: 0 }, { duration: 0.25, ease: 'easeOut' });
    })();

    const vertical = (async () => {
      await play(boneV, { rotate: 360 + OVERSHOOT }, { duration: 0.4, ease: 'easeOut' });
      await play(boneV, { rotate: 360 }, { duration: 0.1, ease: 'easeInOut' });
      await play(boneV, { rotate: 0 }, { duration: 0 });

      await play(boneV, { rotate: -(360 + OVERSHOOT) }, { duration: 0.4, ease: 'easeOut' });
      await play(boneV, { rotate: -360 }, { duration: 0.1, ease: 'easeInOut' });
      await play(boneV, { rotate: 0 }, { duration: 0 });
    })();

    await Promise.all([horizontal, vertical]);
  }

  async function cycle() {
    await Promise.all([
      play(spin, { rotate: 0 }, { duration: 0 }),
      play(dash, { scaleX: 0 }, { duration: 0 }),
      play(excl, { scaleY: 0 }, { duration: 0 }),
      play(main, { x: 0 }, { duration: 0 }),
      play(pro, { x: 0 }, { duration: 0 }),
      play(p2El, { scaleY: 1 }, { duration: 0 }),
      play(dotGroup, { y: 0 }, { duration: 0 }),
      play(tyler, { opacity: 0 }, { duration: 0 }),
      play(boneH, { x: 0 }, { duration: 0 }),
      play(boneV, { rotate: 0 }, { duration: 0 })
    ]);
    toDot();
    if (!alive) return;

    const ease = 'easeInOut';
    const d = 0.9;

    await Promise.all([
      play(dash, { scaleX: 1 }, { duration: d, ease }),
      play(main, { x: shift }, { duration: d, ease }),
      play(pro, { x: space }, { duration: d, ease }),
      play(p2El, { scaleY: -1 }, { duration: d, ease }),
      play(tyler, { opacity: 1 }, { duration: d, ease: 'easeOut' }),
      hopOf(dotGroup, hop, d / 2, d / 2).then(() => {
        if (alive) toComma();
      })
    ]);
    if (!alive) return;

    await play(excl, { scaleY: 1 }, { duration: 0.35, ease: 'easeOut' });
    await hopOf(excl, hop, 0.22, 0.22);
    await wait(150);
    if (!alive) return;

    const back = 1.6;
    colorIndex = (colorIndex + 1) % BG.length;

    const half = window.setTimeout(toDot, back * 500);
    timers.add(half);

    await Promise.all([
      play(spin, { rotate: -360 }, { duration: back, ease }),
      play(dash, { scaleX: 0 }, { duration: back, ease }),
      play(main, { x: 0 }, { duration: back, ease }),
      play(pro, { x: 0 }, { duration: back, ease }),
      play(p2El, { scaleY: 1 }, { duration: back, ease }),
      play(excl, { scaleY: 0 }, { duration: 0.35, ease: 'easeIn' }),
      play(bg, { fill: BG[colorIndex] }, { duration: back, ease }),
      play(tyler, { opacity: 0 }, { duration: back, ease })
    ]);
    if (!alive) return;

    await Promise.all([wait(PAUSE_MS), bones()]);
  }

  async function loop() {
    await wait(300);

    while (alive) {
      await cycle();
    }
  }

  void loop();

  return () => {
    alive = false;
    running.forEach((controls) => controls.stop());
    timers.forEach((id) => clearTimeout(id));
  };
}