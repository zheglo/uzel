<script lang="ts">
  interface Props {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    mask?: string;
    align?: 'left' | 'right';
  }

    let { title, description, image, imageAlt, mask, align = 'left' }: Props = $props();
</script>


<article
  class="card group absolute inset-y-0 right-0 flex w-full items-center bg-white pl-[var(--card-height)] pr-[var(--screen-line-width)]"
>
  <div
    class="absolute bottom-0 left-0 h-full w-[var(--card-height)] overflow-hidden transition-[height] duration-300 ease-out group-hover:h-[calc(100%+var(--head-room))]"
  >
    <img
      class="block h-auto w-full translate-y-[calc(var(--card-height)/4)] grayscale transition-[transform,filter] duration-300 ease-out group-hover:translate-y-0 group-hover:grayscale-0"
      src={image}
      alt={imageAlt}
    />
    
    {#if mask}
      <img
        class="pointer-events-none absolute left-0 block h-auto w-full bottom-[calc(var(--card-height)*-0.882)]"
        src={mask}
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    {/if}
  </div>

  <div
    class="card-text min-w-0 flex-1 {align === 'right' ? 'justify-end text-right' : 'justify-start text-left'}"
  >
    <h3 class="leading-[inherit] m-1">{title}</h3>
    <p class="leading-[inherit] font-sans font-medium m-1">{description}</p>
  </div>
</article>


<style>
  .card {
    /* Максимальный размер букв на экранах от 1024px, в px без единицы. */
    --card-font-max: 18;

    /* Нижний предел уменьшения. Значение временное, подберите по месту. */
    --card-font-min: 12px;

    /* Расстояние между title и description, когда они в две строки. */
    --card-text-gap: 0.25em;

    font-size: clamp(
      var(--card-font-min),
      calc(100vw * var(--card-font-max) / 1024),
      calc(var(--card-font-max) * 1px)
    );
  }

  .card-text {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 0.6em;
    row-gap: var(--card-text-gap);
    line-height: 1.2;
  }

  @media (max-width: 900px) {
    .card-text {
      visibility: hidden;
    }
  }
</style>