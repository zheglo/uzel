<script lang="ts">
  import { animate } from 'motion';
  import { getSkullPose } from '#lib/motion/hero/skull-timeline.ts';
  import boneArrow from '#lib/assets/hero/skull/bone-arrow.svg';
  import boneCross from '#lib/assets/hero/skull/bone-cross.svg';
  import jaw from '#lib/assets/hero/skull/jaw.svg';
  import skullTop from '#lib/assets/hero/skull/skull-top.svg';
  import nose from '#lib/assets/hero/skull/nose.svg';
  import eyeLeft from '#lib/assets/hero/skull/eye-left.svg';
  import eyeRight from '#lib/assets/hero/skull/eye-right.svg';
  import { createCaptionLoop } from '#lib/motion/hero/captions.ts';
  import { poems, pickPoemIndex } from '#lib/content/scull/index.ts';

  let { loading }: { loading: number } = $props();

  let leftSpin = $state(0);
  let rightSpin = $state(0);

  const pose = $derived(getSkullPose(loading));

  let poemIndex = $state(0);
  let stanzaIndex = $state(0);

  const captionLoop = createCaptionLoop({
    count: 2,
    setIndex: (index) => {
      if (index === 0) poemIndex = pickPoemIndex(poemIndex);

      stanzaIndex = index;
    }
  });

  const ready = $derived(loading >= 1);


  function createSpin(set: (value: number) => void) {
    let current = 0;
    let target = 0;
    let controls: { stop: () => void } | null = null;

    return () => {
      controls?.stop();
      target += 180;

      controls = animate(current, target, {
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => {
          current = value;
          set(value);
        }
      });
    };
  }

  const spinLeft = createSpin((value) => {
    leftSpin = value;
  });

  const spinRight = createSpin((value) => {
    rightSpin = value;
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
    <svg class="part skull-top" viewBox="84 0 558 533" aria-hidden="true">
      <defs>
        <filter id="to-black" color-interpolation-filters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
          />
        </filter>

        <mask
          id="skull-holes"
          maskUnits="userSpaceOnUse"
          x="84"
          y="0"
          width="558"
          height="533"
        >
          <rect x="84" y="0" width="558" height="533" fill="#fff" />

          <image
            href={nose}
            x="310.5"
            y="336"
            width="105"
            height="132"
            filter="url(#to-black)"
          />

          <image
            href={eyeLeft}
            x="150.5"
            y="210.5"
            width="161"
            height="161"
            filter="url(#to-black)"
            transform={`rotate(${pose.eyeAngle + leftSpin} 231 291)`}
          />

          <image
            href={eyeRight}
            x="414.5"
            y="210.5"
            width="161"
            height="161"
            filter="url(#to-black)"
            transform={`rotate(${-pose.eyeAngle - rightSpin} 495 291)`}
          />
        </mask>
      </defs>

      <image
        href={skullTop}
        x="84"
        y="0"
        width="558"
        height="533"
        mask="url(#skull-holes)"
      />
    </svg>

    <span class="part eye-left" {@attach onEnter(spinLeft)}></span>
    <span class="part eye-right" {@attach onEnter(spinRight)}></span>
  </div>

  {#key `${poemIndex}:${stanzaIndex}`}
    <div class="caption" data-caption>
      {#each poems[poemIndex][stanzaIndex] as line, lineIndex (lineIndex)}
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
    cursor: pointer;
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

  .char {
    display: inline-block;
  }

  .bone-arrow { --x: 10; --y: 604.5; --w: 706; --h: 359; }
  .bone-cross { --x: 0.5; --y: 596.5; --w: 725; --h: 375; }
  .jaw { --x: 205.73; --y: 475; --w: 312; --h: 215; }
  .skull-top { --x: 84; --y: 0; --w: 558; --h: 533; }
  .eye-left { --x: 150.5; --y: 210.5; --w: 161; --h: 161; }
  .eye-right { --x: 414.5; --y: 210.5; --w: 161; --h: 161; }
</style>