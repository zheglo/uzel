<script lang="ts">
  import { getContext } from 'svelte';

  import {
    navigationIntroKey,
    type NavigationIntroState
  } from '#lib/motion/navigation/context.ts';

  const navigationIntro =
    getContext<NavigationIntroState>(navigationIntroKey);
</script>

<a
  data-navigation-logo
  class="hero-logo fixed left-[var(--hero-logo-left)] top-0 z-30 block h-[var(--hero-mark-size)] w-[var(--hero-mark-size)] transition-transform duration-200 ease-out motion-reduce:transition-none"
  class:logo-hover-enabled={!navigationIntro.heroVisible}
  style:transform={navigationIntro.logoVisible
    ? 'translateY(0)'
    : 'translateY(-100%)'}
  href="#hero"
  aria-label="Вернуться на главный экран"
  inert={navigationIntro.heroVisible || !navigationIntro.logoVisible}
>
  <svg
    class="block h-full w-full"
    xmlns="http://www.w3.org/2000/svg"
    width="128"
    height="128"
    viewBox="0 0 128 128"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M69,0v99c0-11,9-20,20-20s20,9,20,20-9,20-20,20-20-9-20-20v29h59V0h-59Z"
    />

    <rect width="59" height="128" />
  </svg>
</a>

<style>
  :global(:root) {
    --hero-text-width: min(1150px, 54vw);
    --hero-logo-height: min(196px, 7.65625vw);
    --hero-text-height: calc(88dvh - var(--hero-logo-height));

    --hero-first-row-height: min(
      calc(var(--hero-text-width) * 116 / 1150),
      calc(var(--hero-text-height) / 9)
    );

    --hero-first-text-width: calc(
      var(--hero-first-row-height) * 614 / 116
    );

    --hero-first-text-left: calc(
      30vw + var(--hero-text-width) / 2
      - var(--hero-first-text-width)
    );

    /* Размер и зазор пропорциональны первой надписи */
    --hero-mark-size: calc(
      var(--hero-first-text-width) * 128 / 614
    );

    --hero-mark-gap: calc(
      var(--hero-first-text-width) * 46 / 614
    );

    --hero-logo-left: calc(
      var(--hero-first-text-left)
      - var(--hero-mark-gap)
      - var(--hero-mark-size)
    );

    --mark-by-width: calc(var(--hero-text-width) * 128 / 1150);
    --mark-by-height: calc(var(--hero-text-height) * 128 / 1044);
    --mark-natural: min(var(--mark-by-width), var(--mark-by-height));

    --mark-floor: min(
      calc(900px * 0.54 * 128 / 1150),
      var(--mark-by-height)
    );

    --dock-side: calc(40vw * 29 / 488);
    --dock-width: calc(
      60vw - var(--screen-line-width) - var(--dock-side)
    );
    --mark-fill: calc(var(--dock-width) * 128 / 558);

    /* Кнопка блога: 58/128 высоты знака */
    --blog-button-size: calc(var(--hero-mark-size) * 58 / 128);
  }

  @media (max-width: 600px) and (orientation: portrait) {
    :global(:root) {
      --hero-logo-height: calc(60vw * 196 / 902);

      --hero-first-row-height: min(
        calc(var(--hero-text-width) * 116 / 1150 * 1.3),
        calc(var(--hero-text-height) / 11)
      );

      --hero-first-text-width: min(
        var(--hero-text-width),
        calc(var(--hero-first-row-height) * 614 / 116)
      );
    }
  }

  @media (max-width: 900px) {
    :global(:root) {
      --hero-mark-size: min(
        var(--mark-fill),
        max(var(--mark-natural), var(--mark-floor))
      );

      --hero-logo-left: max(
        0px,
        min(
          calc(
            30vw + var(--hero-text-width) / 2
            - var(--mark-natural) * (614 + 46 + 128) / 128
          ),
          calc(var(--dock-width) - var(--hero-mark-size) * 558 / 128)
        )
      );
    }
  }

  .hero-logo {
    color: #000;
  }

  .hero-logo.logo-hover-enabled:hover,
  .hero-logo.logo-hover-enabled:focus-visible {
    color: #c1272d;
  }

  .hero-logo:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
</style>