<script lang="ts">
  import AboutCard from '#lib/components/AboutCard.svelte';
  import { tick } from 'svelte';
  import closeIcon from '#lib/assets/close_b.svg';
  import AboutIntro from '#lib/components/AboutIntro.svelte';
  import AboutPanel from '#lib/components/AboutPanel.svelte';
  import image1 from '#lib/assets/about/partola_card.webp';
  import image2 from '#lib/assets/about/segal_card.webp';
  import image3 from '#lib/assets/about/zheglo_card.webp';
  import image4 from '#lib/assets/about/nikita_card.webp';
  // import image5 from '#lib/assets/about/card-5.webp';
  // import image6 from '#lib/assets/about/blücher_card.webp';
  // import image7 from '#lib/assets/about/card-7.webp';
  import zhegloPhoto from '#lib/assets/about/zheglo.webp?enhanced';
  import partolaPhoto from '#lib/assets/about/partola.webp?enhanced';
  import nikitaPhoto from '#lib/assets/about/nikita.webp?enhanced';
  import segalPhoto from '#lib/assets/about/segal.webp?enhanced';
  import { aboutTexts } from '#lib/content/about/about.ts';
  import AboutPhoto from '#lib/components/AboutPhoto.svelte';
  import type { Picture } from '#lib/types/picture.ts';
  import { createAboutCardTransition } from '#lib/motion/about/card.ts';
  import { createLongPress } from '#lib/motion/about/long-press.ts';
  import AboutHeading from '#lib/components/AboutHeading.svelte';
  import { watchPhotoLoad } from '#lib/motion/about/photo-loader.ts';

  interface Card {
    id: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    photo?: Picture;
    photoAlt?: string;
    focus?: string;
  }

  const initialCards: Card[] = [
    {
      id: 'card-1',
      title: 'Алексей Партола',
      description: 'графический дизайнер, художник и куратор',
      image: image1, imageAlt: 'Алексей Партола',
      photo: partolaPhoto,
      photoAlt: 'Партола после работоы',
      focus: '50% 20%'
    },
    {
      id: 'card-2',
      title: 'Матвей Сегал',
      description: 'аниматор-прокуратор',
      image: image2, imageAlt: 'Матвей Сегал',
      photo: segalPhoto,
      photoAlt: 'Матвей Сегал под работой',
      focus: '50% 20%'
    },
    {
      id: 'card-3',
      title: 'Сергей Юрьевич Жегло',
      description: 'маргинальный мэтр различного дизайна',
      photoAlt: 'Жегло за работой',
      image: image3, imageAlt: 'Сергей Жегло',
      photo: zhegloPhoto,
      focus: '50% 20%'
    },
    {
      id: 'card-4',
      title: 'Никита Скрябин',
      description: 'мультимедиа-художник, дизайнер и куратор',
      image: image4, imageAlt: 'Никита Скрябин',
      photo: nikitaPhoto,
      photoAlt: 'Никита Скрябин перед работой',
      focus: '75% 40%'
    },
    {
      id: 'card-5',
      title: 'Алёна Репкина',
      description: 'аниматор',
      image: '', imageAlt: '',
    },
    {
      id: 'card-6',
      title: 'Юлия Блюхер',
      description: 'работает в разных техниках',
      image: '', imageAlt: '',
    },
    {
      id: 'card-7',
      title: 'Заголовок 7',
      description: 'Описание 7',
      image: '', imageAlt: '',
    }
  ];

  const transition = createAboutCardTransition();

  let cards = $state.raw(initialCards);
  let activeId = $state<string | null>(null);

  let panel: HTMLElement | undefined;
  let markBox: HTMLElement | undefined;

  let leftPart: HTMLElement | undefined;
  let rightPart: HTMLElement | undefined;

  let frame = $state<HTMLElement>();

  let suspendedId: string | null = null;
  let hamburgerHover = false;
  let closeTask: Promise<void> = Promise.resolve();

  let photoBox: HTMLElement | undefined;

  let previewId = $state<string | null>(null);
  let headingBox = $state<HTMLElement>();

  let headingId = $state<string | null>(null);
  let opening = false;

  const headingCard = $derived(cards.find((card) => card.id === headingId));

  const activeCard = $derived(cards.find((card) => card.id === activeId));

  $effect(() => {
    const id = activeCard?.photo ? activeCard.id : null;
    const box = photoBox;

    if (!id || !box) return;

    let stop: (() => void) | undefined;
    let cancelled = false;

    void tick().then(() => {
      if (!cancelled) stop = watchPhotoLoad(box, id);
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  });

  function shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];

    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }

    return result;
  }

  function shuffleWhenHidden(section: HTMLElement) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        transition.reset();
        previewId = null;
        activeId = null;
        cards = shuffle(cards);
        suspendedId = null;
      }
    });

    observer.observe(section);

    return () => observer.disconnect();
  }

  async function closeCard() {
    await transition.close();
    activeId = null;
    headingId = null;
  }

  function suspendPanel() {
    hamburgerHover = true;

    if (!activeId || suspendedId) return;

    suspendedId = activeId;
    closeTask = closeCard();
  }

  async function resumePanel() {
    hamburgerHover = false;

    const id = suspendedId;
    if (!id) return;
    await closeTask;
    if (hamburgerHover || suspendedId !== id) return;

    suspendedId = null;

    const item = document.querySelector<HTMLElement>(`[data-card-id="${id}"]`);
    if (item) selectCard(id, item);
  }

  function isHamburger(target: EventTarget | null) {
    return target instanceof Element && !!target.closest('[data-navigation-toggle]');
  }

  function onPointerOver(event: PointerEvent) {
    if (event.pointerType === 'touch' || !isHamburger(event.target)) return;

    suspendPanel();
  }

  function onPointerOut(event: PointerEvent) {
    if (event.pointerType === 'touch' || !isHamburger(event.target)) return;
    if (isHamburger(event.relatedTarget)) return;

    void resumePanel();
  }

  async function showPreview(id: string, item: HTMLElement) {
    if (activeId || previewId || opening || !leftPart || !frame) return;

    opening = true;
    headingId = id;
    await tick();

    const ok = transition.openPreview(item, { headingBox, leftPart, frame });

    opening = false;

    if (ok) previewId = id;
    else headingId = null;
  }

  async function hidePreview() {
    if (!previewId) return;

    await transition.closePreview();
    previewId = null;
    headingId = null;
  }

  const longPress = createLongPress({
    query: '(max-width: 900px)',
    canStart: () => !activeId && !previewId,
    onPress: showPreview
  });

  function onDocumentClick(event: MouseEvent) {
    const target = event.target;
    if (!isHamburger(event.target)) return;

    if (previewId && !(target instanceof Element && target.closest('[data-card-id]'))) {
      void hidePreview();
    }

    if (!isHamburger(target)) return;

    const wasSuspended = suspendedId !== null;

    suspendedId = null;

    if (activeId && !wasSuspended) void closeCard();
  }

  function onCardClick(id: string, item: HTMLElement) {
    if (longPress.consumeClick()) return;

    if (previewId && previewId !== id) {
      void hidePreview();
      return;
    }

    selectCard(id, item);
  }

  async function selectCard(id: string, item: HTMLElement) {
    if (activeId || opening || !panel || !frame || !markBox || !leftPart || !rightPart) return;

    opening = true;
    headingId = id;
    await tick();

    const ok = transition.open(item, {
      panel,
      frame,
      markBox,
      leftPart,
      rightPart,
      photo: photoBox,
      headingBox
    });

    opening = false;

    if (ok) {
      activeId = id;
      previewId = null;
    } else if (!previewId) {
      headingId = null;
    }
  }

  function closeWhenLeaving(section: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.98) {
          suspendedId = null;

          if (activeId) void closeCard();
          if (previewId) void hidePreview();
        }
      },
      { threshold: [0.98] },

    );

    observer.observe(section);

    return () => observer.disconnect();
  }
</script>

<svelte:document
  onpointerover={onPointerOver}
  onpointerout={onPointerOut}
  onclick={onDocumentClick}
/>

<section
  id="about"
  class="about relative h-dvh overflow-hidden"
  {@attach shuffleWhenHidden}
  {@attach closeWhenLeaving}
>
  <div bind:this={leftPart} class="absolute inset-y-0 left-0 w-[60%] bg-[#D0D3D0]">
    <AboutIntro>
      <p>
        SvelteKit — это фреймворк для быстрой разработки надежных и производительных веб-приложений с использованием Svelte. Если вы переходите с React, SvelteKit похож на Next. Если вы переходите с Vue, SvelteKit похож на Nuxt.
        Чтобы узнать больше о типах приложений, которые можно создавать с помощью SvelteKit, ознакомьтесь с документацией по типам проектов.
      </p>
      <p>
        Коротко говоря, Svelte — это способ создания пользовательских интерфейсов (например, навигационной панели, раздела комментариев или контактной формы), с которыми пользователи взаимодействуют в браузере. Компилятор Svelte преобразует ваши компоненты в JavaScript-код, который рендерит HTML-страницу, и в CSS для её стилизации. Для понимания этого руководства знание Svelte не обязательно, но оно поможет. Если хотите узнать больше, изучите учебник по Svelte.
      </p>
      <p>
        Svelte отвечает за рендеринг UI-компонентов. Вы можете комбинировать эти компоненты и отрисовывать целые страницы, используя только Svelte, но для создания полноценного приложения Svelte недостаточно.
        SvelteKit помогает разрабатывать веб-приложения, следуя современным практикам и предлагая решения для
      </p>
    </AboutIntro>

    <div
      bind:this={panel}
      class="absolute inset-x-0 bottom-0 z-0 bg-white"
      style="top: var(--cards-top); clip-path: inset(0 0 0 100%);"
    ></div>

    <div bind:this={photoBox} class="about-photo" inert>
      {#if activeCard?.photo}
        <AboutPhoto
          src={activeCard.photo}
          alt={activeCard.photoAlt ?? activeCard.imageAlt}
          focus={activeCard.focus}
        />
      {/if}

      <svg class="photo-ring" data-photo-ring viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="50"
          pathLength="1"
          fill="none"
          stroke="#000"
          stroke-dasharray="1"
          stroke-dashoffset="1"
        />
      </svg>
    </div>

    <AboutPanel bind:frame>
      {#each aboutTexts[activeCard?.id ?? ''] ?? [] as paragraph, index (index)}
        <p>{paragraph}</p>
      {/each}
    </AboutPanel>

    <AboutHeading
      bind:box={headingBox}
      title={headingCard?.title}
      description={headingCard?.description}
    />

    <div
      class="pointer-events-none absolute inset-y-0 right-0 w-[var(--screen-line-width)] bg-black"
    >
      <button
        bind:this={markBox}
        type="button"
        inert
        aria-label="Закрыть"
        class="pointer-events-auto absolute left-0 z-60 m-0 block cursor-pointer overflow-hidden border-0 bg-transparent p-0"
        style="width: var(--screen-line-width); height: var(--screen-line-width);"
        onclick={closeCard}
      >
        <span
          data-line-mark
          class="block size-full"
          style="transform: translateY(-100%);"
        >
          <img src={closeIcon} alt="" class="block size-full" />
        </span>
      </button>
    </div>
  </div>

  <div bind:this={rightPart} class="absolute inset-y-0 right-0 z-0 w-[40%] bg-[#D0D3D0]">
    <div
      class="absolute inset-x-0 bottom-0 [container-type:inline-size]"
      style="top: var(--cards-top);"
    >
      <ul
        class="cards m-0 box-border flex h-full list-none flex-col gap-[var(--card-gap)] p-0 pb-[var(--card-side)] px-[var(--card-side)]"
      >
        {#each cards as card (card.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
          <li
            data-card-id={card.id}
            class="relative h-[var(--card-height)] flex-none"
            onclick={(event) => onCardClick(card.id, event.currentTarget)}
            {@attach longPress.attach(card.id)}
          >
            <div data-card-shell class="absolute inset-y-0 right-0 left-0">
              <div
                data-card-plate
                class="absolute inset-y-0 right-0 left-0 -z-10 bg-white"
              ></div>
              <AboutCard
                title={card.title}
                description={card.description}
                image={card.image}
                imageAlt={card.imageAlt}
              />
            </div>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<style>
  .about {
    --panel-side: calc(40vw * 29 / 488);
    --hamburger-size: var(--hamburger-height, calc(40vw * 58 / 488));
    --cards-space: calc(var(--hamburger-size) / 3);
    --cards-top: calc(var(--hamburger-size) + var(--cards-space));
    --cards-area: calc(100dvh - var(--cards-top));
  }

  .cards {
    --card-side: calc(100cqw * 29 / 488);
    --card-h1: calc((var(--cards-area) - var(--card-side)) / 10);
    --card-h2: calc((var(--cards-area) - 7 * var(--card-side)) / 7);
    --card-height: max(var(--card-h1), var(--card-h2));
    --card-gap: min(calc(var(--card-height) / 2), var(--card-side));
    --cards-bar: calc(var(--hamburger-size) / 9);
  }

  .about-photo {
    position: absolute;
    z-index: 0;
    top: var(--photo-top, 0px);
    left: var(--panel-side);
    width: max(0px, calc(var(--photo-space, 0px) - var(--panel-side)));
    aspect-ratio: 1;
    transform: translateX(100vw);
  }

  .photo-ring {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    opacity: 0;
    pointer-events: none;
  }

  .cards li {
    --head-room: max(0px, calc(var(--card-gap) - var(--cards-space)));
    -webkit-touch-callout: none;
    user-select: none;
  }

  @media (max-width: 900px) {
    .about-photo {
      left: var(--photo-left, 0px);
      width: var(--photo-size, 0px);
    }
  }
</style>