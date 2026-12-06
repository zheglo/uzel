<script lang="ts">
  import type { Snippet } from 'svelte';
  import { followLogo } from '#lib/motion/about/follow-logo.ts';
  import { fitText } from '#lib/motion/about/fit-text.ts';

  let { children }: { children?: Snippet } = $props();
</script>


<div {@attach followLogo} {@attach fitText} class="about-intro">
  {@render children?.()}
</div>


<style>
  .about-intro {
    position: absolute;
    top: var(--logo-size, 0px);
    left: max(var(--logo-left, 0px), var(--panel-side));
    right: calc(var(--screen-line-width) + var(--panel-side));
    bottom: var(--panel-side);
    overflow: hidden;
    line-height: 1.2;
  }
</style>