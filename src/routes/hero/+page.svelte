<script lang="ts">
  import type { Component } from 'svelte';
  import { createHeroIntro } from '#lib/motion/hero/intro.ts';
  import exclamatory from '#lib/assets/hero/exclamatory.svg';
  import SkullSwitch from '#lib/components/SkullSwitch.svelte';
  import HeroSkull from '#lib/components/HeroSkull.svelte';
  import BlogButton from '#lib/components/BlogButton.svelte';
  import AboutPanel from '#lib/components/AboutPanel.svelte';
  import { getContext } from 'svelte';
  import { pickBackground } from '#lib/components/hero_bg/index.ts';
  import { fade } from 'svelte/transition';
  import { animate } from 'motion';

  import {
    navigationIntroKey,
    type NavigationIntroState
  } from '#lib/motion/navigation/context.ts';

  let progress = $state(0);
  let moveProgress = $state(0);
  let loadingProgress = $state(0);
  let finishProgress = $state(0);

  let count = $derived(
    Math.min(100, Math.floor(progress * 50) * 2) +
      Math.min(78, Math.floor(loadingProgress * 39) * 2)
  );

  let counterColor = $derived(count === 148 ? '#000000' : '#C1272D');

  let counterOpacity = $derived(Math.min(1, (progress * 5) / 0.3));

  let rotation = $derived((progress + loadingProgress) * 3600);

  let dashOffset = $derived(1 - progress);
  let loadingDashOffset = $derived(1 - loadingProgress);

  let circleTranslateX = $derived(-706 * moveProgress);

  const exclamationStart = (24 / 39) * 3.5;

  let exclamationReveal = $derived(
    Math.min(1, Math.max(0, (loadingProgress * 3.5 - exclamationStart) / 0.3))
  );

  let additionalTextOpacity = $derived(
    Math.min(1, Math.max(0, (loadingProgress * 39 - 24) / 15))
  );

  let finishTime = $derived(finishProgress * 2.6);

  let exclamationScale = $derived.by(() => {
    if (finishTime < 0.3) {
      return 1 + (finishTime / 0.3) * 2;
    }

    if (finishTime < 1.3) {
      return 3;
    }

    if (finishTime < 1.6) {
      return 3 - ((finishTime - 1.3) / 0.3) * 2;
    }

    return 1;
  });

  let showIndicators = $derived(finishProgress < 1);
  let Background = $state<Component | null>(null);

	let blogCover = $state(false);

  const navigationIntro = getContext<NavigationIntroState>(navigationIntroKey);

  const intro = createHeroIntro(
    (value) => {
      progress = value;
      navigationIntro.logoVisible = value >= 1;
    },
    (value) => {
      moveProgress = value;
    },
    (value) => {
      loadingProgress = value;
      navigationIntro.opacity = value;
    },
    (value) => {
      finishProgress = value;
    }
  );

  const blogVisible = $derived(
    navigationIntro.logoVisible && navigationIntro.heroVisible
  );

  const blogParagraphs: string[] = ['этот блог не ловит блох'];

  let blogFrame = $state<HTMLElement>();
	let blogKey = $state(0);
	let blogOpen = $state(false);

	function setBlogProgress(frameProgress: number, textProgress: number) {
		const frame = blogFrame;

		if (!frame) return;

		frame.style.transform = `translateX(${(1 - frameProgress) * 100}vw)`;

		const paragraphs = Array.from(frame.querySelectorAll<HTMLElement>('p'));

		paragraphs.forEach((paragraph, index) => {
			const lag = Math.min(0.5, index * 0.12);
			const value = Math.min(1, Math.max(0, (textProgress - lag) / (1 - lag)));

			paragraph.style.transform = `translateX(${(1 - value) * 110}%)`;
		});
	}

	function openBlog() {
		if (!blogFrame) return;

		blogFrame.inert = false;
		blogOpen = true;
		blogCover = true;
	}

	function closeBlog() {
		if (!blogFrame) return;

		blogFrame.inert = true;
		blogOpen = false;
	}

	function resetBlog() {
		setBlogProgress(0, 0);
		closeBlog();
		blogKey += 1;
		blogCover = false;
	}

  let skullReplay = $state<number | null>(null);
  const skullLoading = $derived(skullReplay ?? loadingProgress);

  let skullAnimation: { stop: () => void } | null = null;

  let skullOn = $state(false);
  const skullVisible = $derived(!Background || skullOn);

  function toggleSkull() {
    skullAnimation?.stop();

    if (skullOn) {
      skullOn = false;
      skullReplay = null;
      return;
    }

    skullOn = true;
    skullReplay = 0;

    skullAnimation = animate(0, 1, {
      duration: 3,
      ease: 'linear',
      onUpdate: (value) => {
        skullReplay = value;
      },
      onComplete: () => {
        skullReplay = null;
        skullAnimation = null;
      }
    });
  }

  function trackHeroVisibility(element: HTMLElement) {
    navigationIntro.heroVisible = true;

    let wasVisible = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        const visible =
          entry.isIntersecting && entry.intersectionRatio > 0.001;

        navigationIntro.heroVisible = visible;

        if (wasVisible && !visible) {
					resetBlog();

          skullAnimation?.stop();
          skullAnimation = null;
          skullReplay = null;
          skullOn = false;

          Background = pickBackground();
        }

        wasVisible = visible;
      },
      { threshold: [0, 0.001] }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      navigationIntro.heroVisible = false;
    };
  }
</script>

<section
  id="hero"
  class="relative isolate h-[100dvh] w-full overflow-hidden"
  aria-label="Главный экран"
  {@attach intro}
  {@attach trackHeroVisibility}
>
  {#if Background}
    <div class="absolute inset-0 z-0">
      <Background />
    </div>
  {/if}

  <div
    class="hero-left absolute inset-y-0 left-0 w-[60%]"
    style:opacity={progress}
    style:background-color={Background ? 'transparent' : 'var(--surface)'}
    style:visibility={skullVisible ? 'visible' : 'hidden'}
  >
    <HeroSkull loading={skullLoading} />
  </div>

  <div class="hero-blog" class:is-shown={blogVisible} inert={!blogVisible}>
		{#key blogKey}
    	<BlogButton
				onopen={openBlog}
				onclose={closeBlog}
				onclosed={() => (blogCover = false)}
				onprogress={setBlogProgress}
			/>
		{/key}
  </div>

  <div
    class="absolute inset-y-0 right-0 w-[40%] bg-[var(--surface)]"
    style:opacity={progress}
    style:visibility={Background ? 'hidden' : 'visible'}
  ></div>

  <div
    class="pointer-events-none absolute inset-y-0 left-0 w-[60%]"
    style:opacity={additionalTextOpacity}
    aria-hidden="true"
  >
    <div
      class="absolute left-1/2 top-[40%] flex w-[min(430px,36vw)] -translate-x-1/2 -translate-y-1/2 flex-col gap-[min(58px,calc(36vw*58/430))]"
    ></div>
  </div>

  <div class="composition" class:blog-open={blogCover} aria-hidden="true">
    <div
      class="line"
      data-hero-line
      style:transform={`scaleY(${progress})`}
    ></div>
    <div class="line" style:transform={`scaleY(${progress})`}></div>

    <div class="circle-group">
      <svg
        class="circles"
        width="228"
        height="196"
        viewBox="0 0 228 196"
        fill="none"
      >
        <!-- Неподвижная окружность -->
        <path
          d="M 48 98 A 82 82 0 0 1 212 98 A 82 82 0 0 1 48 98"
          pathLength="1"
          stroke="#000000"
          stroke-width="32"
          stroke-linecap="butt"
          stroke-dasharray="1 1"
          stroke-dashoffset={dashOffset}
        />

        <!-- Окружность, перемещающаяся влево -->
        <path
          d="M 48 98 A 82 82 0 0 1 212 98 A 82 82 0 0 1 48 98"
          pathLength="1"
          stroke="#000000"
          stroke-width="32"
          stroke-linecap="butt"
          stroke-dasharray="1 1"
          stroke-dashoffset={dashOffset}
          transform={`translate(${circleTranslateX} 0)`}
        />

        <!-- Центральный индикатор «С» -->
        <path
          d="M 187.982756 155.982756
            A 82 82 0 1 1 187.982756 40.017244"
          transform="translate(-353 0)"
          pathLength="1"
          stroke="#000000"
          stroke-width="32"
          stroke-linecap="butt"
          stroke-dasharray="1 1"
          stroke-dashoffset={loadingDashOffset}
          opacity={loadingProgress > 0 ? 1 : 0}
        />
      </svg>

      {#if showIndicators}
        <div class="counter-position">
          <span
            class="counter font-local"
            style:color={counterColor}
            style:opacity={counterOpacity}
          >
            {count}
          </span>
        </div>

        <div class="percent-position">
          <span
            class="percent font-local text-[#C1272D]"
            style:transform={`rotate(${rotation}deg)`}
            style:opacity={counterOpacity}
          >
            %
          </span>

          <div
            class="exclamation"
            style:transform={`scale(${exclamationScale})`}
          >
            <div
              class="exclamation-reveal"
              style:clip-path={`inset(${(1 - exclamationReveal) * 100}% 0 0 0)`}
            >
              <img
                class="exclamation-image"
                src={exclamatory}
                width="12"
                height="40"
                alt=""
              />
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

	<div style:opacity={progress} inert={progress < 1}>
		{#if Background && !blogOpen}
			<div class="skull-switch" transition:fade={{ duration: 200 }}>
				<SkullSwitch on={skullOn} ontoggle={toggleSkull} />
			</div>
		{/if}
	</div>
</section>

<div class="hero-blog-frame">
	<AboutPanel bind:frame={blogFrame}>
		{#each blogParagraphs as paragraph, index (index)}
			<p>{paragraph}</p>
		{/each}
	</AboutPanel>
</div>

<style>
  .composition {
    --composition-width: min(902px, 35.234375vw);

    position: absolute;
    inset-block: 0;
    z-index: 50;

    width: var(--composition-width);
    left: calc(60% - var(--composition-width) * 706 / 902);

    transform: none;
    container-type: inline-size;
    pointer-events: none;
  }

  .line {
    position: absolute;
    inset-block: 0;
    left: calc(674 / 902 * 100%);
    width: calc(32 / 902 * 100%);
    background-color: #000000;
    transform-origin: center bottom;
		translate: var(--blog-line-shift, 0px) 0;
  }

	@media (max-width: 900px) {
		.composition.blog-open {
			z-index: 20;
		}
	}

  .circle-group {
    position: absolute;
    bottom: 5%;
    left: calc(674 / 902 * 100%);
    width: calc(228 / 902 * 100%);
    aspect-ratio: 228 / 196;
  }

  .circles {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .counter-position {
    position: absolute;
    top: 50%;
    left: calc(130 / 228 * 100%);
    transform: translate(-50%, -50%);
  }

  .counter {
    display: block;
    font-size: calc(100cqw * 48 / 902 * 0.8);
    font-weight: 400;
    line-height: 1;
    white-space: nowrap;
    text-box: trim-both cap alphabetic;
    translate: 0 0.05em;
  }

  .percent-position {
    position: absolute;
    top: 50%;
    left: 100%;
    display: flex;
    align-items: flex-end;
    gap: calc(100cqw * 12 / 902);
    margin-left: calc(100cqw * 12 / 902);
    transform: translateY(-50%);
    text-box: trim-both cap alphabetic;
  }

  .percent {
    display: block;
    flex: none;
    font-size: calc(100cqw * 50.666667 / 902);
    font-weight: 400;
    line-height: 1;
    white-space: nowrap;
    transform-origin: center;
  }

  .exclamation {
    flex: none;
    width: calc(100cqw * 18 / 902);
    height: calc(100cqw * 60 / 902);
    transform-origin: center bottom;
  }

  .exclamation-reveal {
    width: 100%;
    height: 100%;
  }

  .exclamation-image {
    display: block;
    width: 100%;
    height: 100%;
  }

  .hero-left {
    /*
    * По текущей геометрии:
    * ширина composition = min(902px, 35.234375vw);
    * высота окружностей = ширина composition × 196 / 902.
    */
    --hero-logo-height: min(196px, 7.65625vw);
    --hero-text-logo-gap: 3dvh;

    container-type: inline-size;
  }

  .skull-switch {
    --w: var(--theme-switch-width, clamp(2.5rem, 4vw, 4rem));

    position: absolute;
    top: 0;
    right: calc(10vw + var(--w) * 1.5);
    z-index: 70;
    width: calc(var(--w) * 0.55);
  }

  @media (max-width: 600px) and (orientation: portrait) {
    .composition {
      --composition-width: 211.40625px;
    }

    .hero-left {
      /*
      * Новая высота лого:
      * ширина композиции × 196 / 902.
      * Используется для отступа текста над лого.
      */
      --hero-logo-height: calc(60vw * 196 / 902);
    }
  }

  .hero-blog {
    position: fixed;
    z-index: 30;
    left: calc(var(--hero-logo-left) + var(--hero-mark-size));
    top: calc(var(--hero-mark-size) * 0.6);
    transition:
      transform 200ms ease-out,
      opacity 200ms ease-out;
  }


	.hero-blog.is-shown {
		transition:
			transform 650ms cubic-bezier(0.22, 1, 0.36, 1) 350ms,
			opacity 300ms ease-out 350ms;
	}

	.hero-blog:not(.is-shown) {
		opacity: 0;
		transform: translateY(-100%);
		pointer-events: none;
	}

  .hero-blog-frame {
    --panel-side: calc(40vw * 29 / 488);

    position: fixed;
    inset-block: 0;
    left: 0;
    z-index: calc(var(--menu-z, 60) + 1);
    width: 60%;
    overflow: hidden;
		clip-path: inset(0 var(--screen-line-width) 0 0);
    pointer-events: none;
  }

  .hero-blog-frame :global(.about-frame) {
    pointer-events: auto;
		background: rgb(255 255 255 / 0.92);
  }

  @media (max-width: 900px) {
    .hero-blog-frame {
      width: 100%;
    }
		.hero-blog {
      z-index: 30;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-blog,
		.hero-blog.is-shown {
      transition: none;
    }
  }
</style>