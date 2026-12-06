import { animate } from 'motion';

const DURATION = 0.6;
const CLOSE_DURATION = 0.75;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Какие экраны считаются узкими.
const NARROW_QUERY = '(max-width: 767px)';

const PLATE_LEFT =
  'calc(-1 * (var(--card-side) + var(--screen-line-width)))';

const PANEL_HIDDEN = 'inset(0 0 0 100%)';
const PANEL_VISIBLE = 'inset(0 0 0 0)';

const MARK_HIDDEN = 'translateY(-100%)';
const MARK_VISIBLE = 'translateY(0%)';

const LEFT_WIDTH = '60%';
const LEFT_WIDTH_FULL = '100%';

const RIGHT_SHIFT = 'translateX(100%)';
const RIGHT_HOME = 'translateX(0%)';

const MARK_SCALE = 2;
const BOX_HOME = 'scale(1)';
const BOX_SCALED = `scale(${MARK_SCALE})`;

const FRAME_DELAY = 0.08;
const NARROW_FRAME_DELAY = DURATION * 0.4;

interface AboutCardElements {
  panel: HTMLElement;
  frame: HTMLElement;
  markBox: HTMLElement;
  leftPart: HTMLElement;
  rightPart: HTMLElement;
}

interface AboutCardElements {
  panel: HTMLElement;
  markBox: HTMLElement;
  leftPart: HTMLElement;
  rightPart: HTMLElement;
}

interface ActiveCard extends AboutCardElements {
  item: HTMLElement;
  shell: HTMLElement;
  plate: HTMLElement;
  mark: HTMLElement;
}

// 0 — закрыто, 1 — плашка, 2 — панель и ×,
// 3 — левая часть расширена, 4 — × увеличен.
type Stage = 0 | 1 | 2 | 3 | 4;

export function createAboutCardTransition() {
  let active: ActiveCard | null = null;
  let closing = false;
  let stage: Stage = 0;
  let revision = 0;
  let detachResize: (() => void) | null = null;

  const animations: Array<{ cancel: () => void }> = [];
  const options = { duration: DURATION, ease: EASE };

  const reducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const narrow = () => window.matchMedia(NARROW_QUERY).matches;

  function stop() {
    revision += 1;

    for (let index = animations.length - 1; index >= 0; index -= 1) {
      animations[index].cancel();
    }

    animations.length = 0;
  }

  async function play(list: Array<ReturnType<typeof animate>>) {
    animations.push(...list);
    await Promise.all(list);
  }

  function applyPlate(card: ActiveCard) {
    card.plate.style.left = PLATE_LEFT;
  }

  function revealFrame(card: ActiveCard, hidden: string, delay: number) {
    const total = DURATION + delay;

    return animate(
      card.frame,
      { clipPath: [hidden, hidden, PANEL_VISIBLE] },
      { duration: total, times: [0, delay / total, 1], ease: EASE }
    );
  }

  function frameHidden(card: ActiveCard) {
    const frame = card.frame.getBoundingClientRect();
    const line = card.markBox.getBoundingClientRect();
    const gap = Math.max(0, line.left - frame.right);

    return `inset(0 ${-gap}px 0 ${frame.width + gap}px)`;
  }

  function applyPanel(card: ActiveCard) {
    card.panel.style.clipPath = PANEL_VISIBLE;
    card.mark.style.transform = MARK_VISIBLE;
  }

  function applyFrame(card: ActiveCard) {
    card.frame.style.clipPath = PANEL_VISIBLE;
    card.frame.inert = false;
  }

  function applyExtend(card: ActiveCard) {
    card.leftPart.style.width = LEFT_WIDTH_FULL;
    card.rightPart.style.transform = RIGHT_SHIFT;
    card.rightPart.inert = true;
  }

  function applyScale(card: ActiveCard) {
    card.markBox.style.transformOrigin = 'top right';
    card.markBox.style.transform = BOX_SCALED;
  }

  function syncMarkBoxTop(card: ActiveCard) {
    const line = card.markBox.offsetParent;

    if (!(line instanceof HTMLElement)) return;

    const top =
      card.item.getBoundingClientRect().top - line.getBoundingClientRect().top;

    card.markBox.style.top = `${top}px`;
  }

  function restore(card: ActiveCard) {
    detachResize?.();
    detachResize = null;

    card.shell.style.removeProperty('z-index');
    card.plate.style.removeProperty('left');
    card.leftPart.style.removeProperty('width');
    card.rightPart.style.removeProperty('transform');
    card.rightPart.inert = false;
    card.panel.style.clipPath = PANEL_HIDDEN;
    card.mark.style.transform = MARK_HIDDEN;
    card.markBox.style.removeProperty('transform');
    card.markBox.style.removeProperty('transform-origin');
    card.markBox.style.removeProperty('top');
    card.markBox.inert = true;
    stage = 0;
  }

  async function openSequence(card: ActiveCard, token: number) {
    stage = 1;
    applyPlate(card);

    await play([
      animate(card.plate, { left: ['0px', PLATE_LEFT] }, options)
    ]);

    if (token !== revision) return;

    stage = 2;
    applyPanel(card);

    card.rightPart.getAnimations().forEach((animation) => animation.cancel());

    await play([
      animate(card.panel, { clipPath: [PANEL_HIDDEN, PANEL_VISIBLE] }, options),
      animate(card.mark, { transform: [MARK_HIDDEN, MARK_VISIBLE] }, options)
    ]);

    if (token !== revision) return;

    stage = 3;
    applyExtend(card);
    applyFrame(card);

    await play([
      animate(card.leftPart, { width: [LEFT_WIDTH, LEFT_WIDTH_FULL] }, options),
      animate(card.rightPart, { transform: [RIGHT_HOME, RIGHT_SHIFT] }, options),
      revealFrame(card, PANEL_HIDDEN, NARROW_FRAME_DELAY)
    ]);

    if (token !== revision) return;

    stage = 4;
    applyScale(card);

    await play([
      animate(card.markBox, { transform: [BOX_HOME, BOX_SCALED] }, options)
    ]);
  }

  function open(item: HTMLElement, elements: AboutCardElements): boolean {
    if (active) return false;

    const { panel, frame, markBox, leftPart, rightPart } = elements;
    const shell = item.querySelector<HTMLElement>('[data-card-shell]');
    const plate = item.querySelector<HTMLElement>('[data-card-plate]');
    const mark = markBox.querySelector<HTMLElement>('[data-line-mark]');
    const line = markBox.offsetParent;

    if (!shell || !plate || !mark || !(line instanceof HTMLElement)) {
      return false;
    }

    const card: ActiveCard = {
      item,
      shell,
      plate,
      mark,
      panel,
      frame,
      markBox,
      leftPart,
      rightPart
    };

    active = card;

    const handleResize = () => {
      if (!active || closing) return;

      syncMarkBoxTop(active);
    };

    window.addEventListener('resize', handleResize);
    detachResize = () => window.removeEventListener('resize', handleResize);

    syncMarkBoxTop(card);
    markBox.inert = false;
    shell.style.zIndex = '30';

    const isNarrow = narrow();

    if (reducedMotion()) {
      applyPlate(card);
      applyPanel(card);

      if (isNarrow) {
        applyExtend(card);
        applyScale(card);
      }

      stage = isNarrow ? 4 : 2;
      return true;
    }

    if (isNarrow) {
      void openSequence(card, revision);
      return true;
    }

    stage = 2;
    applyPlate(card);
    applyPanel(card);

    animations.push(
      animate(plate, { left: ['0px', PLATE_LEFT] }, options),
      animate(panel, { clipPath: [PANEL_HIDDEN, PANEL_VISIBLE] }, options),
      animate(mark, { transform: [MARK_HIDDEN, MARK_VISIBLE] }, options),
      revealFrame(card, frameHidden(card), FRAME_DELAY)
    );

    return true;
  }

  async function close() {
    const card = active;

    if (!card || closing) return;

    closing = true;
    card.markBox.inert = true;
    card.frame.inert = true;

    const startStage = stage;

    // Фактическое состояние сохраняем до отмены анимаций.
    const now = {
      top: getComputedStyle(card.markBox).top
    };

    stop();

    const token = revision;

    if (!reducedMotion()) {
      if (startStage >= 3) {
        card.rightPart.inert = false;

        // × сразу возвращается к обычному размеру.
        card.markBox.style.transform = BOX_HOME;

        card.rightPart.getAnimations().forEach((animation) => animation.cancel());

        // Плашка, линия, правая часть, панель и × возвращаются одновременно.
        await play([
          animate(
            card.plate,
            { left: [PLATE_LEFT, '0px'] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.leftPart,
            { width: [LEFT_WIDTH_FULL, LEFT_WIDTH] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.rightPart,
            { transform: [RIGHT_SHIFT, RIGHT_HOME] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.panel,
            { clipPath: [PANEL_VISIBLE, PANEL_HIDDEN] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.mark,
            { transform: [MARK_VISIBLE, MARK_HIDDEN] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.markBox,
            { top: [now.top, '0px'] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
          animate(
            card.frame,
            { clipPath: [PANEL_VISIBLE, frameHidden(card)] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
        ]);

        if (token !== revision) return;
      } else if (startStage === 2 && !narrow()) {
        // Большой экран: × уходит вверх, плашка и панель возвращаются.
        await play([
          animate(
            card.mark,
            { transform: [MARK_VISIBLE, MARK_HIDDEN] },
            { duration: DURATION, ease: EASE }
          ),
          animate(
            card.plate,
            { left: [PLATE_LEFT, '0px'] },
            { duration: DURATION, ease: EASE }
          ),
          animate(
            card.panel,
            { clipPath: [PANEL_VISIBLE, PANEL_HIDDEN] },
            { duration: DURATION, ease: EASE }
          ),
          animate(
            card.frame,
            { clipPath: [PANEL_VISIBLE, frameHidden(card)] },
            { duration: CLOSE_DURATION, ease: EASE }
          ),
        ]);

        if (token !== revision) return;
      }
    }

    restore(card);
    active = null;
    closing = false;
  }

  // Мгновенный сброс без анимации.
  function reset() {
    stop();

    if (active) restore(active);

    active = null;
    closing = false;
  }

  return { open, close, reset };
  card.frame.style.clipPath = PANEL_HIDDEN;
  card.frame.inert = true;
  card.frame.querySelector<HTMLElement>('[data-frame-scroll]')?.scrollTo(0, 0);
}