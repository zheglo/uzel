import { animate } from 'motion';
import { createHeading, type Heading } from '#lib/motion/about/heading.ts';
import { watchFrameScroll } from '#lib/motion/about/frame-scroll.ts';

const DURATION = 0.6;
const CLOSE_DURATION = 0.75;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Какие экраны считаются узкими.
const NARROW_QUERY = '(max-width: 900px)';

const PLATE_LEFT = 'calc(-1 * (var(--card-side) + var(--screen-line-width)))';
const PREVIEW_PLATE_LEFT = '-60vw';

const PANEL_HIDDEN = 'inset(0 0 0 100%)';
const PANEL_VISIBLE = 'inset(0 0 0 0)';

const MARK_HIDDEN = 'translateY(-100%)';
const MARK_VISIBLE = 'translateY(0%)';

const LEFT_WIDTH = '60%';
const LEFT_WIDTH_FULL = '100%';

const RIGHT_SHIFT = 'translateX(100%)';
const RIGHT_HOME = 'translateX(0%)';

const BOX_HOME = 'scale(1)';
const BOX_SCALED = 'scale(2)';

const FRAME_DELAY = 0.08;
const NARROW_FRAME_DELAY = DURATION * 0.4;
const PHOTO_DELAY = FRAME_DELAY + 0.06;

const FRAME_HIDDEN = 'translateX(100vw)';
const FRAME_SHOWN = 'translateX(0px)';

const DROP_DURATION = 1.8;
const DROP_EASE: [number, number, number, number] = [0.45, 0, 0.2, 1];
const HEADING_DELAY = 0.08;

const SCROLL_MOTION = { duration: 0.35, ease: EASE };

interface AboutCardElements {
  panel: HTMLElement;
  frame: HTMLElement;
  markBox: HTMLElement;
  leftPart: HTMLElement;
  rightPart: HTMLElement;
  photo?: HTMLElement;
  headingBox?: HTMLElement;
  onsettled?: () => void;
}

interface ActiveCard extends AboutCardElements {
  item: HTMLElement;
  shell: HTMLElement;
  plate: HTMLElement;
  mark: HTMLElement;
  heading?: Heading;
}

interface PreviewCard {
  item: HTMLElement;
  shell: HTMLElement;
  plate: HTMLElement;
  heading: Heading | null;
}

// 0 — закрыто, 1 — плашка, 2 — панель и ×,
// 3 — левая часть расширена, 4 — × увеличен.
type Stage = 0 | 1 | 2 | 3 | 4;

export function createAboutCardTransition() {
  let active: ActiveCard | null = null;
  let preview: PreviewCard | null = null;
  let closing = false;
  let previewClosing = false;
  let stage: Stage = 0;
  let revision = 0;
  let dropped = false;
  let collapsed = false;
  let headingFinal = false;
  let detachResize: (() => void) | null = null;

  const animations: Array<{ cancel: () => void }> = [];
  const previewAnimations: Array<{ cancel: () => void }> = [];
  const options = { duration: DURATION, ease: EASE };
  const closeOptions = { duration: CLOSE_DURATION, ease: EASE };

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

  // Превью: на узком экране плашка раскрывается влево.
  function stopPreview() {
    previewAnimations.forEach((animation) => animation.cancel());
    previewAnimations.length = 0;
  }

  function clearPreview(card: PreviewCard) {
    card.shell.style.removeProperty('z-index');
    card.plate.style.removeProperty('left');
    card.heading?.clear();
  }

  function openPreview(
    item: HTMLElement,
    parts: { headingBox?: HTMLElement; leftPart: HTMLElement; frame: HTMLElement }
  ): boolean {
    if (active || preview || !narrow()) return false;

    const shell = item.querySelector<HTMLElement>('[data-card-shell]');
    const plate = item.querySelector<HTMLElement>('[data-card-plate]');

    if (!shell || !plate) return false;

    const { headingBox, leftPart, frame } = parts;
    const heading = headingBox ? createHeading(headingBox, item, leftPart, frame) : null;

    preview = { item, shell, plate, heading };
    shell.style.zIndex = '30';
    plate.style.left = PREVIEW_PLATE_LEFT;
    heading?.showText();

    if (!reducedMotion()) {
      previewAnimations.push(
        animate(plate, { left: ['0px', PREVIEW_PLATE_LEFT] }, options)
      );

      if (heading) previewAnimations.push(heading.slideIn(options, HEADING_DELAY));
    }

    return true;
  }

  async function closePreview() {
    const current = preview;

    if (!current || previewClosing) return;

    previewClosing = true;
    stopPreview();

    if (!reducedMotion()) {
      const list = [
        animate(current.plate, { left: [PREVIEW_PLATE_LEFT, '0px'] }, options)
      ];

      if (current.heading) list.push(current.heading.slideOut(options));

      previewAnimations.push(...list);
      await Promise.all(list);

      if (preview !== current) return;
    }

    clearPreview(current);
    preview = null;
    previewClosing = false;
  }

  function applyPlate(card: ActiveCard) {
    card.plate.style.left = PLATE_LEFT;
  }

  function frameShift(card: ActiveCard, edge: number) {
    return `translateX(${Math.max(0, edge - card.frame.offsetLeft)}px)`;
  }

  function revealFrame(card: ActiveCard, edge: number, delay: number) {
    const from = frameShift(card, edge);
    const total = DURATION + delay;

    return animate(
      card.frame,
      { transform: [from, from, FRAME_SHOWN] },
      { duration: total, times: [0, delay / total, 1], ease: EASE }
    );
  }

  function currentDrop(card: ActiveCard) {
    return parseFloat(getComputedStyle(card.frame).getPropertyValue('--frame-drop')) || 0;
  }

  function placePhoto(card: ActiveCard) {
    const photo = card.photo;
    if (!photo) return;

    const { frame } = card;

    photo.style.setProperty('--photo-top', `${frame.offsetTop - currentDrop(card)}px`);

    if (narrow()) {
      photo.style.setProperty('--photo-left', `${frame.offsetLeft}px`);
      photo.style.setProperty('--photo-size', `${frame.offsetWidth}px`);
    } else {
      photo.style.setProperty('--photo-space', `${frame.offsetLeft}px`);
    }
  }

  function dropFrame(card: ActiveCard) {
    const size = card.frame.offsetWidth;
    if (!card.photo || size === 0) return [];

    const token = revision;
    const animation = animate(
      card.frame,
      { '--frame-drop': ['0px', `${size}px`] },
      { duration: DROP_DURATION, ease: DROP_EASE }
    );

    void animation.then(() => {
      if (token === revision && active === card && !closing) dropped = true;
    });

    return [animation];
  }

  function collapse(card: ActiveCard) {
    if (!dropped || collapsed) return [];

    const size = currentDrop(card);

    if (size === 0) return [];

    collapsed = true;
    dropped = false;

    const rise = animate(
      card.frame,
      { '--frame-drop': [`${size}px`, '0px'] },
      SCROLL_MOTION
    );

    const list = [rise, ...(card.heading?.conceal(SCROLL_MOTION) ?? [])];

    if (card.photo) {
      const photo = card.photo;

      list.push(
        animate(
          photo,
          { transform: ['translateY(0px)', `translateY(${-size}px)`], opacity: [1, 0] },
          SCROLL_MOTION
        )
      );

      void rise.then(() => {
        if (!collapsed) return;

        photo.style.transform = `translateY(${-size}px)`;
        photo.style.opacity = '0';
      });
    }

    void rise.then(() => {
      if (collapsed) card.frame.style.setProperty('--frame-drop', '0px');
    });

    return list;
  }

  function expand(card: ActiveCard) {
    if (!collapsed) return [];

    const size = card.frame.offsetWidth;

    collapsed = false;

    const drop = animate(
      card.frame,
      { '--frame-drop': ['0px', `${size}px`] },
      SCROLL_MOTION
    );

    const list = [drop, ...(card.heading?.reveal(SCROLL_MOTION) ?? [])];

    if (card.photo) {
      list.push(
        animate(
          card.photo,
          { transform: [`translateY(${-size}px)`, 'translateY(0px)'], opacity: [0, 1] },
          SCROLL_MOTION
        )
      );
    }

    void drop.then(() => {
      if (collapsed || active !== card || closing) return;

      card.photo?.style.setProperty('transform', FRAME_SHOWN);
      card.photo?.style.removeProperty('opacity');
      dropped = true;
    });

    return list;
  }

  function showPhoto(card: ActiveCard) {
    const photo = card.photo;
    if (!photo) return;

    placePhoto(card);
    photo.style.transform = FRAME_SHOWN;
    photo.inert = false;
  }

  function photoShift(card: ActiveCard) {
    const photo = card.photo;
    if (!photo) return null;

    return `translateX(${Math.max(0, card.leftPart.offsetWidth - photo.offsetLeft)}px)`;
  }

  function revealPhoto(card: ActiveCard, delay: number) {
    const photo = card.photo;
    const from = photoShift(card);
    if (!photo || !from || photo.offsetWidth === 0) return [];

    const total = DURATION + delay;

    return [
      animate(
        photo,
        { transform: [from, from, FRAME_SHOWN] },
        { duration: total, times: [0, delay / total, 1], ease: EASE }
      )
    ];
  }

  function hidePhoto(card: ActiveCard, duration: number) {
    const photo = card.photo;
    const to = photoShift(card);
    if (!photo || !to || photo.offsetWidth === 0) return [];

    return [animate(photo, { transform: [FRAME_SHOWN, to] }, { duration, ease: EASE })];
  }

  function applyPanel(card: ActiveCard) {
    card.panel.style.clipPath = PANEL_VISIBLE;
    card.mark.style.transform = MARK_VISIBLE;
  }

  function applyFrame(card: ActiveCard) {
    card.frame.style.transform = FRAME_SHOWN;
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

    const top = card.item.getBoundingClientRect().top - line.getBoundingClientRect().top;

    card.markBox.style.top = `${top}px`;
  }

  function restore(card: ActiveCard) {
    card.heading?.clear();
    headingFinal = false;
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

    if (card.photo) {
      card.photo.style.transform = FRAME_HIDDEN;
      card.photo.inert = true;
      card.photo.style.removeProperty('--photo-top');
      card.photo.style.removeProperty('--photo-space');
      card.photo.style.removeProperty('--photo-left');
      card.photo.style.removeProperty('--photo-size');
    }

    dropped = false;
    stage = 0;
    card.frame.style.removeProperty('--frame-drop');
    card.frame.style.transform = FRAME_HIDDEN;
    card.frame.inert = true;
    card.frame.querySelector<HTMLElement>('[data-frame-scroll]')?.scrollTo(0, 0);
    collapsed = false;
  }

  async function openSequence(card: ActiveCard, token: number, fromPreview: boolean) {
    const heading = card.heading;

    stage = 1;

    if (heading) {
      if (!fromPreview) {
        card.plate.style.left = PREVIEW_PLATE_LEFT;
        heading.showText();

        await play([
          animate(card.plate, { left: ['0px', PREVIEW_PLATE_LEFT] }, options),
          heading.slideIn(options, HEADING_DELAY)
        ]);

        if (token !== revision) return;
      }
    } else {
      applyPlate(card);

      await play([animate(card.plate, { left: ['0px', PLATE_LEFT] }, options)]);

      if (token !== revision) return;
    }

    stage = 2;
    applyPanel(card);

    card.rightPart.getAnimations().forEach((animation) => animation.cancel());

    const rise = heading ? [heading.rise(options)] : [];

    heading?.settle();

    await play([
      animate(card.panel, { clipPath: [PANEL_HIDDEN, PANEL_VISIBLE] }, options),
      animate(card.mark, { transform: [MARK_HIDDEN, MARK_VISIBLE] }, options),
      ...rise
    ]);

    if (token !== revision) return;

    applyPlate(card);

    stage = 3;
    applyExtend(card);
    applyFrame(card);

    await play([
      animate(card.leftPart, { width: [LEFT_WIDTH, LEFT_WIDTH_FULL] }, options),
      animate(card.rightPart, { transform: [RIGHT_HOME, RIGHT_SHIFT] }, options),
      revealFrame(card, document.documentElement.clientWidth, NARROW_FRAME_DELAY),
      ...(heading ? [heading.headroom(options)] : [])
    ]);

    if (token !== revision) return;

    heading?.settleHeadroom();

    stage = 4;
    applyScale(card);
    showPhoto(card);
    headingFinal = true;

    await play([
      animate(card.markBox, { transform: [BOX_HOME, BOX_SCALED] }, options),
      ...(heading ? heading.grow(options) : []),
      ...dropFrame(card)
    ]);

    if (token !== revision) return;

    heading?.finish();
    card.onsettled?.();
  }

  function open(item: HTMLElement, elements: AboutCardElements): boolean {
    if (active || previewClosing) return false;
    if (preview && preview.item !== item) return false;

    const taken = preview;

    if (taken) {
      stopPreview();
      preview = null;
    }

    const { panel, frame, markBox, leftPart, rightPart, photo, headingBox, onsettled } =
      elements;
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
      rightPart,
      photo,
      onsettled,
      heading: undefined
    };

    if (narrow()) {
      card.heading =
        taken?.heading ??
        (headingBox ? (createHeading(headingBox, item, leftPart, frame) ?? undefined) : undefined);
    }

    active = card;

    const handleResize = () => {
      if (!active || closing) return;

      syncMarkBoxTop(active);
    };

    const frameObserver = new ResizeObserver(() => {
      if (dropped && narrow()) {
        card.frame.style.setProperty('--frame-drop', `${card.frame.offsetWidth}px`);
      }

      if (headingFinal && !closing) card.heading?.follow();

      placePhoto(card);
    });

    frameObserver.observe(frame);
    window.addEventListener('resize', handleResize);

    const scroller = frame.querySelector<HTMLElement>('[data-frame-scroll]');
    const detachScroll =
      scroller && !reducedMotion()
        ? watchFrameScroll(
            scroller,
            { hide: () => collapse(card), show: () => expand(card) },
            () => !closing
          )
        : null;

    detachResize = () => {
      window.removeEventListener('resize', handleResize);
      frameObserver.disconnect();
      detachScroll?.();
    };

    syncMarkBoxTop(card);
    markBox.inert = false;
    shell.style.zIndex = '30';

    const isNarrow = narrow();

    if (reducedMotion()) {
      applyPlate(card);
      applyPanel(card);
      applyFrame(card);
      showPhoto(card);

      if (isNarrow) {
        applyExtend(card);
        applyScale(card);
        card.heading?.showText();
        card.heading?.finish();
        headingFinal = true;
        card.frame.style.setProperty('--frame-drop', `${card.frame.offsetWidth}px`);
        dropped = true;
        card.onsettled?.();
      }

      stage = isNarrow ? 4 : 2;
      return true;
    }

    if (isNarrow) {
      void openSequence(card, revision, !!taken);
      return true;
    }

    stage = 2;
    applyPlate(card);
    applyPanel(card);
    applyFrame(card);
    showPhoto(card);

    animations.push(
      animate(plate, { left: ['0px', PLATE_LEFT] }, options),
      animate(panel, { clipPath: [PANEL_HIDDEN, PANEL_VISIBLE] }, options),
      animate(mark, { transform: [MARK_HIDDEN, MARK_VISIBLE] }, options),
      revealFrame(card, card.leftPart.offsetWidth, FRAME_DELAY),
      ...revealPhoto(card, PHOTO_DELAY)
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
      top: getComputedStyle(card.markBox).top,
      drop: currentDrop(card),
      headTop: card.heading?.currentTop() ?? '0px'
    };

    dropped = false;
    headingFinal = false;

    stop();

    const token = revision;

    if (!reducedMotion()) {
      if (startStage >= 3) {
        card.rightPart.inert = false;

        // × сразу возвращается к обычному размеру.
        card.markBox.style.transform = BOX_HOME;

        card.rightPart.getAnimations().forEach((animation) => animation.cancel());

        // Плашка, линия, правая часть, панель, рамка и × возвращаются одновременно.
        await play([
          animate(card.plate, { left: [PLATE_LEFT, '0px'] }, closeOptions),
          animate(card.leftPart, { width: [LEFT_WIDTH_FULL, LEFT_WIDTH] }, closeOptions),
          animate(card.rightPart, { transform: [RIGHT_SHIFT, RIGHT_HOME] }, closeOptions),
          animate(card.panel, { clipPath: [PANEL_VISIBLE, PANEL_HIDDEN] }, closeOptions),
          animate(card.mark, { transform: [MARK_VISIBLE, MARK_HIDDEN] }, closeOptions),
          animate(card.markBox, { top: [now.top, '0px'] }, closeOptions),
          animate(
            card.frame,
            { transform: [FRAME_SHOWN, frameShift(card, card.leftPart.offsetWidth)] },
            closeOptions
          ),
          animate(card.frame, { '--frame-drop': [`${now.drop}px`, '0px'] }, closeOptions),
          ...hidePhoto(card, CLOSE_DURATION),
          ...(card.heading
            ? [
                card.heading.fall(now.headTop, closeOptions),
                card.heading.slideOut({
                  duration: CLOSE_DURATION / 2,
                  delay: CLOSE_DURATION / 2,
                  ease: EASE
                })
              ]
            : [])
        ]);

        if (token !== revision) return;
      } else if (startStage === 2 && !narrow()) {
        // Большой экран: × уходит вверх, плашка и панель возвращаются.
        const closeBase = { duration: DURATION, ease: EASE };

        await play([
          animate(card.mark, { transform: [MARK_VISIBLE, MARK_HIDDEN] }, closeBase),
          animate(card.plate, { left: [PLATE_LEFT, '0px'] }, closeBase),
          animate(card.panel, { clipPath: [PANEL_VISIBLE, PANEL_HIDDEN] }, closeBase),
          animate(
            card.frame,
            { transform: [FRAME_SHOWN, frameShift(card, card.leftPart.offsetWidth)] },
            closeBase
          ),
          ...hidePhoto(card, DURATION)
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

    if (preview) {
      stopPreview();
      clearPreview(preview);
      preview = null;
      previewClosing = false;
    }

    active = null;
    closing = false;
  }

  return { open, close, reset, openPreview, closePreview };
}