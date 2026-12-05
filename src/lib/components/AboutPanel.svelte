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
  <div class="frame-line" aria-hidden="true"></div>


  <div data-frame-scroll class="frame-scroll text-right">
    {@render children?.()}
  </div>
</div>


<style>
  .about-frame {
    --frame-border: 1px;
    --frame-pad: var(--screen-line-width);
    --gap-start: calc(var(--logo-size, 0px) * 59 / 128);
    --gap-end: calc(var(--logo-size, 0px) * 69 / 128);
    --gap-depth: calc(var(--frame-border) + 1px);


    position: absolute;
    z-index: 10;
    top: var(--logo-size, 0px);
    left: var(--logo-left, 0px);
    right: calc(var(--screen-line-width) + var(--panel-side));
    bottom: var(--panel-side);
    clip-path: inset(0 0 0 100%);
  }


  .frame-line {
    position: absolute;
    inset: 0;
    pointer-events: none;
    border: var(--frame-border) solid #000;
    clip-path: polygon(
      0 0,
      var(--gap-start) 0,
      var(--gap-start) var(--gap-depth),
      var(--gap-end) var(--gap-depth),
      var(--gap-end) 0,
      100% 0,
      100% 100%,
      0 100%
    );
  }


  .frame-scroll {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    padding: var(--frame-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
</style>