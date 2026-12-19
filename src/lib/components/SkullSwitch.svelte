<script lang="ts">
  let { on, ontoggle }: { on: boolean; ontoggle: () => void } = $props()
  const label = $derived(on ? 'выключить череп' : 'включить череп')

  let tip = $state<{ x: number; y: number } | null>(null)

  function move(event: PointerEvent) {
    tip = { x: event.clientX, y: event.clientY }
  }
</script>

<button
  type="button"
  class="block w-full cursor-pointer appearance-none border-0 bg-transparent p-0"
  aria-pressed={on}
  aria-label={label}
  onclick={ontoggle}
  onpointerenter={move}
  onpointermove={move}
  onpointerleave={() => (tip = null)}
  onblur={() => (tip = null)}
>
  <svg viewBox="0 0 34 40.07" class="block h-full w-full" aria-hidden="true">
    <path
      fill="#fff"
      d="M32,17c0-8.28-6.72-15-15-15S2,8.72,2,17c0,5.58,3.05,10.44,7.57,13.02v5.98l7.43,2,7.43-2v-5.98c4.52-2.58,7.57-7.44,7.57-13.02Z"
    />
    <path
      fill="#000"
      d="M17,2c8.28,0,15,6.72,15,15,0,5.58-3.05,10.44-7.57,13.02v5.98l-7.43,2-7.43-2v-5.98c-4.52-2.58-7.57-7.44-7.57-13.02,0-8.28,6.72-15,15-15M17,0C7.63,0,0,7.63,0,17c0,5.68,2.87,10.99,7.57,14.13v6.4l9.43,2.54,9.43-2.54v-6.4c4.7-3.14,7.57-8.45,7.57-14.13C34,7.63,26.37,0,17,0h0Z"
    />
    <polygon
      fill="#000"
      points="25 20.04 19 20.04 19 14.04 15 14.04 15 20.04 9 20.04 9 24.04 15 24.04 15 30.04 19 30.04 19 24.04 25 24.04 25 20.04"
      style:transform-box="fill-box"
      style:transform-origin="center"
      style:transform={on ? 'rotate(45deg)' : 'rotate(0deg)'}
      style:transition="transform 300ms ease"
    />
  </svg>
  {#if tip}
    <span
      class="pointer-events-none fixed whitespace-nowrap rounded bg-black px-2 py-1 font-sans text-xs text-white"
      style:left="{tip.x + 14}px"
      style:top="{tip.y + 18}px"
      role="tooltip"
    >
      {label}
    </span>
  {/if}
</button>