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
  <svg viewBox="0 0 34 42" class="block h-full w-full" aria-hidden="true">
    <path
      fill="#fff"
      d="M31.92,16.96c0-8.26-6.7-14.96-14.96-14.96S1.99,8.69,1.99,16.96c0,5.57,3.05,10.41,7.55,12.99v7.99l7.41,1.99,7.41-1.99v-7.99c4.51-2.58,7.55-7.42,7.55-12.99Z"
    />
    <path
      fill="#000"
      d="M16.96,1.99c8.26,0,14.96,6.7,14.96,14.96,0,5.57-3.05,10.41-7.55,12.99v7.99l-7.41,1.99-7.41-1.99v-7.99c-4.51-2.58-7.55-7.42-7.55-12.99C1.99,8.69,8.69,1.99,16.96,1.99M16.96,0C7.61,0,0,7.61,0,16.96c0,5.67,2.87,10.97,7.55,14.1v8.41l9.4,2.53,9.4-2.53v-8.41c4.69-3.13,7.55-8.43,7.55-14.1C33.91,7.61,26.31,0,16.96,0h0Z"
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