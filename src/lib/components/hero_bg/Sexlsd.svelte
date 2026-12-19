<script lang="ts">
  import SexlsdBg from '#lib/assets/hero/bg/sexlsd.svg';
  import SexlsdText from '#lib/assets/hero/bg/sexlsd-text.svg';
  import Lsdsex from '#lib/assets/hero/bg/lsdsex.webp';
</script>

<section class="absolute inset-0 overflow-hidden" aria-hidden="true">
  <img
    class="absolute inset-y-0 left-0 h-full w-[60%] object-cover"
    src={SexlsdBg}
    alt=""
    decoding="async"
  />
  <img
    class="absolute inset-y-0 right-0 h-full w-[40%] object-cover"
    src={Lsdsex}
    alt=""
    decoding="async"
  />
  <img
    class="pointer-events-none absolute inset-y-0 left-0 h-full w-auto max-w-none"
    src={SexlsdText}
    alt=""
    decoding="async"
  />
</section>