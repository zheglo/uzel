<script lang="ts">
  import { animate } from 'motion';
  import letter1 from '#lib/assets/hero/bg/letter1.svg';
  import letter2 from '#lib/assets/hero/bg/letter2.svg';
  import letter3 from '#lib/assets/hero/bg/letter3.svg';

  const cells = [
    { color: '#B00000', src: letter1, duration: 6,   left: '15.26%', top: '1.14%', height: '82.6%' },
    { color: '#0000FF', src: letter2, duration: 7.5, left: '20.97%', top: '1.29%', height: '82.71%' },
    { color: '#005920', src: letter3, duration: 9,   left: '10.55%', top: '1.14%', height: '81.93%' }
  ];

  function spin(duration: number) {
    return (el: HTMLElement) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const controls = animate(
        el,
        { rotateY: 360 },
        { duration, ease: 'linear', repeat: Infinity }
      );

      return () => controls.stop();
    };
  }
</script>

<section
  class="absolute inset-0 grid grid-cols-[760fr_744fr_1024fr] overflow-hidden"
  aria-hidden="true"
>
  {#each cells as cell (cell.color)}
    <div
      class="relative"
      style:background-color={cell.color}
      style:perspective="1200px"
    >
      <img
        class="absolute h-auto w-auto will-change-transform"
        style:left={cell.left}
        style:top={cell.top}
        style:height={cell.height}
        src={cell.src}
        alt=""
        {@attach spin(cell.duration)}
      />
    </div>
  {/each}
</section>