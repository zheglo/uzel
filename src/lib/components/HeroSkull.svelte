<script lang="ts">
  import { getSkullPose } from '#lib/motion/hero/skull-timeline.ts';
  import boneArrow from '#lib/assets/hero/skull/bone-arrow.svg';
  import boneCross from '#lib/assets/hero/skull/bone-cross.svg';
  import jaw from '#lib/assets/hero/skull/jaw.svg';
  import skullTop from '#lib/assets/hero/skull/skull-top.svg';
  import nose from '#lib/assets/hero/skull/nose.svg';
  import eyeLeft from '#lib/assets/hero/skull/eye-left.svg';
  import eyeRight from '#lib/assets/hero/skull/eye-right.svg';
  import { createCaptionLoop } from '#lib/motion/hero/captions.ts';

  let { loading }: { loading: number } = $props();
  let leftTurns = $state(0);
  let rightTurns = $state(0);

  const pose = $derived(getSkullPose(loading));

  const texts = [
    ['разрушим', 'мир насилья', 'до основанья'],
    ['замутим', 'стиль веселья', 'без названия']
  ];

  let textIndex = $state(0);

  const ready = $derived(loading >= 1);

  const captionLoop = createCaptionLoop({
    count: texts.length,
    setIndex: (index) => {
      textIndex = index;
    }
  });

  function onEnter(action: () => void) {
    return (element: HTMLElement) => {
      function handle() {
        if (loading < 1) return;

        action();
      }

      element.addEventListener('pointerenter', handle);

      return () => element.removeEventListener('pointerenter', handle);
    };
  }
</script>

<div class="skull" aria-hidden="true" {@attach ready && captionLoop}>
  <img
    class="part bone-arrow"
    src={boneArrow}
    alt=""
    draggable="false"
    style:translate={`0 ${pose.boneDrop}dvh`}
    style:rotate={`${pose.boneTurn}deg`}
  />
  <img
    class="part bone-cross"
    src={boneCross}
    alt=""
    draggable="false"
    style:translate={`0 ${pose.boneDrop}dvh`}
    style:rotate={`${-pose.boneTurn}deg`}
  />

  <img class="part jaw" src={jaw} alt="" draggable="false" />

  <div class="top" data-skull-top>
    <img class="part skull-top" src={skullTop} alt="" draggable="false" />
    <span class="part mark nose" style:mask-image={`url("${nose}")`}></span>
    <span
      class="part eye-left"
      style:rotate={`${pose.eyeAngle}deg`}
      {@attach onEnter(() => leftTurns++)}
    >
      <span
        class="mark glyph"
        style:mask-image={`url("${eyeLeft}")`}
        style:rotate={`${leftTurns * 180}deg`}
      ></span>
    </span>

    <span
      class="part eye-right"
      style:rotate={`${-pose.eyeAngle}deg`}
      {@attach onEnter(() => rightTurns++)}
    >
      <span
        class="mark glyph"
        style:mask-image={`url("${eyeRight}")`}
        style:rotate={`${-rightTurns * 180}deg`}
      ></span>
    </span>
  </div>

  {#key textIndex}
    <div class="caption" data-caption>
      {#each texts[textIndex] as line (line)}
        <div class="line">
          {#each [...line] as char, index (index)}
            <span class="char" data-char>{char === ' ' ? '\u00A0' : char}</span>
          {/each}
        </div>
      {/each}
    </div>
  {/key}
</div>

<style>
  .top {
    position: absolute;
    inset: 0;
  }
  .skull {
    --u: calc(100cqw / 726);

    position: absolute;
    left: 50%;
    top: 45%;
    width: min(28.8vw, 62dvh);
    aspect-ratio: 726 / 948;
    transform: translate(-50%, -50%);
    container-type: inline-size;
  }

  .part {
    position: absolute;
    display: block;
    max-width: none;
    left: calc(var(--x) * var(--u));
    top: calc(var(--y) * var(--u));
    width: calc(var(--w) * var(--u));
    height: calc(var(--h) * var(--u));
  }

  .mark {
    background-color: var(--surface);
    mask-repeat: no-repeat;
    mask-size: 100% 100%;
  }

  .glyph {
    position: absolute;
    inset: 0;
    transition: rotate 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    .glyph {
      transition: none;
    }
  }

  .caption {
    position: absolute;
    left: calc(363 * var(--u));
    top: calc(541 * var(--u));
    translate: -50% -50%;
    opacity: 0;
    text-align: center;
    white-space: nowrap;
    pointer-events: none;
    color: #000;
    font-family: 'Playfair Display', serif;
    font-style: italic;
    font-weight: 400;
    font-size: 100px;
    line-height: 1.05;
  }

  .part {
    cursor: pointer;
  }

  .char {
    display: inline-block;
  }

  .bone-arrow { --x: 10; --y: 604.5; --w: 706; --h: 359; }
  .bone-cross { --x: 0.5; --y: 596.5; --w: 725; --h: 375; }
  .jaw { --x: 205.73; --y: 475; --w: 312; --h: 215; }
  .skull-top { --x: 84; --y: 0; --w: 558; --h: 533; }
  .nose { --x: 310.5; --y: 336; --w: 105; --h: 132; }
  .eye-left { --x: 150.5; --y: 210.5; --w: 161; --h: 161; }
  .eye-right { --x: 414.5; --y: 210.5; --w: 161; --h: 161; }
</style>