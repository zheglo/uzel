<script lang="ts">
  import type { Snippet } from 'svelte';
  import { followLogo } from '#lib/motion/about/follow-logo.ts';

  interface Props {
    frame?: HTMLElement;
    children?: Snippet;
  }

  let { frame = $bindable(), children }: Props = $props();
</script>

<div bind:this={frame} {@attach followLogo} class="about-frame" inert>
  <div data-frame-scroll class="frame-scroll text-left text-pretty text-ellipsis">
    {@render children?.()}
  </div>
</div>

<style>
  .about-frame {
    --frame-border: 1px;
    --frame-pad: var(--screen-line-width);

    position: absolute;
    box-sizing: border-box;
    background: #fff;
    top: calc(var(--logo-size, 0px) - var(--frame-border) + var(--frame-drop, 0px));
    left: var(--logo-left, 0px);
    right: calc(var(--screen-line-width) + var(--panel-side));
    bottom: var(--panel-side);
    border: var(--frame-border) solid #000;
    transform: translateX(100vw);
  }

  .frame-scroll {
    position: absolute;
    top: var(--head-height, 0px);
    left: 0;
    right: 0;
    bottom: 0;
    box-sizing: border-box;
    padding: var(--frame-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .frame-scroll::-webkit-scrollbar {
    display: none;
  }

  .frame-scroll :global(p) {
    margin: 0;
  }

  .frame-scroll :global(p + p) {
    margin-top: 0.6em;
  }

  @media (max-width: 900px) {
    .about-frame {
      left: calc(var(--logo-left, 0px) + var(--logo-size, 0px) * 69 / 128);
      right: auto;
      width: calc(
        100vw - var(--screen-line-width) * 2
        - var(--logo-left, 0px) - var(--logo-size, 0px) * 69 / 128
      );
    }
  }
</style>