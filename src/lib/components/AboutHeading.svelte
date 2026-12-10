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
    <h3 class="mr-3 mb-0 leading-[inherit]">{title}</h3>
    <p class="mr-3 mt-1 font-sans font-medium leading-[inherit]">{description}</p>
  </div>
</div>

<style>
  .about-heading {
    display: none;
    position: absolute;
    z-index: 40;
    box-sizing: border-box;
    padding-right: 0.75em;
    overflow: hidden;
    pointer-events: none;
    text-align: right;
    font-size: clamp(12px, calc(100vw * 18 / 1024), 18px);
  }

  .heading-text {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: baseline;
    column-gap: 0.6em;
    row-gap: 0.05em;
    line-height: 1.2;
    transform: translateX(100%);
  }

  @media (max-width: 900px) {
    .about-heading {
      display: block;
    }
  }
</style>