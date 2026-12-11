<script lang="ts">
  type Theme = 'default' | 'gold';

  const KEY = 'theme';

  let theme = $state<Theme>('default');

  function sync() {
    theme = document.documentElement.dataset.theme === 'gold' ? 'gold' : 'default';
  }

  function choose(next: Theme) {
    theme = next;

    if (next === 'gold') document.documentElement.dataset.theme = 'gold';
    else delete document.documentElement.dataset.theme;

    try {
      localStorage.setItem(KEY, next);
    } catch {
      // хранилище недоступно
    }
  }

  function onKey(event: KeyboardEvent, next: Theme) {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    choose(next);
  }
</script>

<svg
  class="theme-switch"
  viewBox="0 14 54 34"
  xmlns="http://www.w3.org/2000/svg"
  role="group"
  aria-label="Цвет фона"
  {@attach sync}
>
  <g
    class="part"
    role="button"
    tabindex="0"
    aria-label="Серый фон"
    aria-pressed={theme === 'default'}
    onclick={() => choose('default')}
    onkeydown={(event) => onKey(event, 'default')}
  >
    <rect x="0" y="0" width="26" height="48" fill="transparent" />
    <path
      fill="#d0d3d0"
      d="M17.8,29.51s-7.8-13.51-7.8-13.51c0,0-7.8,13.51-7.81,13.52-.76,1.32-1.19,2.85-1.19,4.48,0,4.97,4.03,9,9,9s9-4.03,9-9c0-1.63-.44-3.17-1.2-4.49Z"
    />
    <path
      fill="#fff"
      d="M10,16s7.8,13.51,7.8,13.51c.76,1.32,1.2,2.85,1.2,4.49,0,4.97-4.03,9-9,9S1,38.97,1,34c0-1.63.43-3.16,1.19-4.48,0,0,7.81-13.52,7.81-13.52M10,14S1.32,29.02,1.32,29.04c-.86,1.49-1.32,3.21-1.32,4.96,0,5.51,4.49,10,10,10s10-4.49,10-10c0-1.75-.46-3.48-1.33-4.99h0s-8.67-15.01-8.67-15.01h0Z"
    />
  </g>

  <rect x="26" y="0" width="2" height="48" fill="#fff" />

  <g
    class="part"
    role="button"
    tabindex="0"
    aria-label="Жёлтый фон"
    aria-pressed={theme === 'gold'}
    onclick={() => choose('gold')}
    onkeydown={(event) => onKey(event, 'gold')}
  >
    <rect x="28" y="0" width="26" height="48" fill="transparent" />
    <path
      fill="#dbb333"
      d="M51.8,29.51s-7.8-13.51-7.8-13.51c0,0-7.8,13.51-7.81,13.52-.76,1.32-1.19,2.85-1.19,4.48,0,4.97,4.03,9,9,9s9-4.03,9-9c0-1.63-.44-3.17-1.2-4.49Z"
    />
    <path
      fill="#fff"
      d="M44,16s7.8,13.51,7.8,13.51c.76,1.32,1.2,2.85,1.2,4.49,0,4.97-4.03,9-9,9s-9-4.03-9-9c0-1.63.43-3.16,1.19-4.48,0,0,7.81-13.52,7.81-13.52M44,14s-8.68,15.02-8.68,15.04c-.86,1.49-1.32,3.21-1.32,4.96,0,5.51,4.49,10,10,10s10-4.49,10-10c0-1.75-.46-3.48-1.33-4.99h0s-8.67-15.01-8.67-15.01h0Z"
    />
  </g>
</svg>

<style>
  .theme-switch {
    position: absolute;
    top: 0;
    right: 10vw;
    z-index: 60;
    width: var(--theme-switch-width, clamp(2.5rem, 4vw, 4rem));
    height: auto;
  }

  .part {
    cursor: pointer;
    opacity: 0.55;
    transition: opacity 0.2s;
  }

  .part:hover,
  .part[aria-pressed='true'] {
    opacity: 1;
  }

  .part:focus-visible {
    outline: 2px solid #c1272d;
    outline-offset: 2px;
  }
</style>