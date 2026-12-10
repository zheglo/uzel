<script lang="ts">
  export type Picture = typeof import('#lib/assets/about/partola.webp?enhanced').default;

  interface Props {
    src: Picture;
    alt: string;
    focus?: string;
  }

  let { src, alt, focus = '50% 50%' }: Props = $props();

  let dialog: HTMLDialogElement | undefined;
</script>

<button
  type="button"
  class="m-0 block aspect-square w-full cursor-zoom-in overflow-hidden rounded-full border border-[color:var(--photo-border,#000)] bg-transparent p-0"
  aria-label="Открыть фото полностью"
  onclick={() => dialog?.showModal()}
>
  <enhanced:img
    {src}
    {alt}
    sizes="(min-width: 1024px) 40vw, 90vw"
    class="block size-full object-cover"
    style:object-position={focus}
  />
</button>

<dialog
  bind:this={dialog}
  class="m-auto max-h-dvh max-w-[100vw] border-0 bg-transparent p-4"
  onclick={() => dialog?.close()}
>
  <enhanced:img
    {src}
    {alt}
    sizes="100vw"
    loading="lazy"
    class="block max-h-[calc(100dvh-2rem)] w-auto max-w-full cursor-zoom-out object-contain"
  />
</dialog>