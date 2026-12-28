<script lang="ts">
  import { createBlogButton } from '#lib/motion/hero/blog-button.ts';

  let {
    label = 'Блог',
    onopen,
    onclose,
    onclosed,
    onprogress
  }: {
    label?: string;
    onopen?: () => void;
    onclose?: () => void;
    onclosed?: () => void;
    onprogress?: (frame: number, text: number) => void;
  } = $props();

  const uid = $props.id();
</script>

<button
  data-blog-button
  class="blog-button"
  type="button"
  aria-label={label}
  aria-expanded="false"
  {@attach createBlogButton({ onopen, onclose, onclosed, onprogress })}
>
  <svg
    data-blog="svg"
    class="block size-full overflow-visible"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 58 58"
    aria-hidden="true"
  >
    {#snippet letters()}
      <g transform="translate(0 8)">
        <g data-blog="lift">
          <g data-blog="b">
            <rect x="11.71" y="8" width="5.2" height="26" />
            <rect data-blog="b-bar" x="11.71" y="8" width="16.49" height="5.2" />
            <circle cx="24.71" cy="26.2" r="7.8" />
          </g>

          <g data-blog="g" visibility="hidden">
            <rect x="11.71" y="8" width="5.2" height="26" />
            <rect x="11.71" y="8" width="26" height="5.2" />
          </g>

          <g data-blog="l" visibility="hidden">
            <rect x="11.71" y="8" width="5.2" height="26" />
            <rect x="11.71" y="8" width="26" height="5.2" />
          </g>

          <path data-blog="o" fill-rule="evenodd" d="" />
        </g>
      </g>
    {/snippet}

    <defs>
      <mask
        id="{uid}-mask"
        maskUnits="userSpaceOnUse"
        x="-3000"
        y="-3000"
        width="8000"
        height="8000"
      >
        <rect x="-3000" y="-3000" width="8000" height="8000" fill="#fff" />
        <g fill="#000">
          {@render letters()}
        </g>
      </mask>

      <clipPath id="{uid}-above" clipPathUnits="userSpaceOnUse">
        <rect x="-3000" y="-3000" width="8000" height="3000" />
      </clipPath>
    </defs>

    <path
      data-blog="ring"
      class="blog-ring"
      pathLength="1"
      fill="none"
      pointer-events="none"
    />

    <rect
      data-blog="plate"
      x="0"
      y="0"
      width="58"
      height="58"
      rx="29"
      fill="#fff"
      mask="url(#{uid}-mask)"
    />

    <g fill="#fff" clip-path="url(#{uid}-above)">
      {@render letters()}
    </g>

    <g
      data-blog="x"
      fill="#fff"
      visibility="hidden"
      pointer-events="none"
      style="cursor: pointer"
    >
      <polygon
        points="24 0 22 0 12 10 2 0 0 0 0 2 10 12 0 22 0 24 2 24 12 14 22 24 24 24 24 22 14 12 24 2 24 0"
      />
      <rect width="24" height="24" fill="transparent" />
    </g>
  </svg>
</button>

<style>
  .blog-button {
    display: block;
    width: var(--blog-button-size);
    height: var(--blog-button-size);
    padding: 0;
    border: 0;
    overflow: visible;
    background: transparent;
    cursor: pointer;
  }

  .blog-button:focus-visible {
    outline: 2px solid #c1272d;
    outline-offset: 3px;
  }

  .blog-ring {
    stroke: #000;
    stroke-opacity: 0.35;
    stroke-dasharray: 1 1;
    stroke-dashoffset: 1;
  }

  :global(.hero-blog.is-shown) .blog-ring {
    animation: blog-ring 900ms cubic-bezier(0.4, 0, 0.2, 1) 1000ms both;
  }

  @keyframes blog-ring {
    from {
      stroke-dashoffset: 1;
      stroke-opacity: 0.35;
    }
    85% {
      stroke-dashoffset: 0;
      stroke-opacity: 0.35;
    }
    to {
      stroke-dashoffset: 0;
      stroke-opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.hero-blog.is-shown) .blog-ring {
      animation: none;
      stroke-dashoffset: 0;
      stroke-opacity: 1;
    }
  }
</style>