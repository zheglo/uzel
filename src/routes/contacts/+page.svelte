<script lang="ts">
  import logoO from '#lib/assets/logoO.svg';
</script>

<section
  id="contacts"
  class="relative h-[100dvh] w-full"
  aria-label="Контакты"
>
  <div
    class="absolute inset-y-0 left-0 w-[60%] bg-[#DBB333]"
    aria-hidden="true"
  >
    <div
      class="pointer-events-none absolute inset-y-0 right-0 w-[var(--screen-line-width)] bg-black"
    ></div>

    <img
      class="pointer-events-none absolute left-1/2 top-1/2 block h-auto max-w-[50%] -translate-x-1/2 -translate-y-1/2"
      src={logoO}
      alt=""
      draggable="false"
    />
  </div>

  <div
    class="absolute inset-y-0 right-0 w-[40%] bg-[#C1272D]"
    aria-hidden="true"
  ></div>
</section>