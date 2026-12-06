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
  <div data-frame-scroll class="frame-scroll text-right">
    {@render children?.()}
  </div>
</div>


<style>
  .about-frame {
    --frame-pad: var(--screen-line-width);

    position: absolute;
    z-index: 10;
    box-sizing: border-box;
    top: var(--logo-size, 0px);
    left: var(--logo-left, 0px);
    right: calc(var(--screen-line-width) + var(--panel-side));
    bottom: var(--panel-side);
    border: 1px solid #000;
    clip-path: inset(0 0 0 100%);
  }

  .frame-scroll {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    padding: var(--frame-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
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