<script lang="ts">
  import { createCardButton } from '#lib/motion/about/card-button.ts';

  let {
    letter = 'Б',
    label,
    shown = false,
    ready = false,
    index = 0,
    photo,
    frame,
    onactivate
  }: {
    letter?: 'Б' | 'Р';
    label: string;
    shown?: boolean;
    ready?: boolean;
    index?: number;
    photo?: HTMLElement;
    frame?: HTMLElement;
    onactivate?: () => void;
  } = $props();
</script>

<div
  class="about-button-slot"
  data-index={index}
  {@attach createCardButton({ shown, ready, index, photo, frame })}
>
  <button class="about-button" type="button" aria-label={label} onclick={onactivate}>
    <svg viewBox="0 0 58 58" class="svg" aria-hidden="true">
      <circle class="plate" cx="29" cy="29" r="28.5" />
        <g class="letter">
          <rect x="15.02" y="6.5" width="9" height="45" />
          {#if letter === 'Б'}
            <rect x="15.02" y="6.5" width="28.5" height="9" />
            <circle cx="37.52" cy="38" r="13.5" />
          {:else}
            <circle cx="37.52" cy="20" r="13.5" />
          {/if}
        </g>
    </svg>
  </button>
</div>

<style>
  .about-button-slot {
    --about-button-size: var(--blog-button-size);

    position: absolute;
    z-index: 0;
    left: 0;
    top: 0;
    left: calc(100% - var(--screen-line-width) - var(--hero-mark-size) - var(--about-button-size));
    width: var(--about-button-size);
    height: var(--about-button-size);
    visibility: hidden;
    transform: translateX(var(--slide, 100%));
  }

  .about-button {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .plate {
    fill: #fff;
    stroke: #000;
    stroke-width: 1px;
    vector-effect: non-scaling-stroke;
    transition: fill 150ms ease-out;
  }

  .letter {
    fill: #000;
  }

  .about-button:hover .plate,
  .about-button:focus-visible .plate {
    fill: #c1272d;
  }


  @media (max-width: 900px) {
  .about-button-slot {
    z-index: 40;
    left: calc(100% - var(--screen-line-width) - var(--hero-mark-size) - var(--about-button-size));
    transform: translateY(var(--drop, 0px)) rotate(var(--spin, 0deg));
  }

  .about-button-slot[data-index='1'] {
    left: var(--hero-mark-size);
  }
}
</style>