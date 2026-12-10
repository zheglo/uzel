<script lang="ts">
  interface Props {
    box?: HTMLElement;
    title?: string;
    description?: string;
  }

  let { box = $bindable(), title = '', description = '' }: Props = $props();
</script>

<div bind:this={box} class="about-heading">
  <div data-heading-text class="heading-text">
    <h3 class="heading-title">{title}</h3>
    <p class="heading-description">{description}</p>
  </div>
</div>

<style>
  .about-heading {
    display: none;
    position: absolute;
    z-index: 40;
    overflow: hidden;
    pointer-events: none;
    text-align: right;
  }

  .heading-text {
    transform: translateX(100%);
    font-size: clamp(12px, calc(100vw * 18 / 1024), 18px);
    line-height: 1.2;
  }

  .heading-title,
  .heading-description {
    margin: 0;
    line-height: inherit;
  }

  @media (max-width: 900px) {
    .about-heading {
      display: block;
    }
  }
</style>