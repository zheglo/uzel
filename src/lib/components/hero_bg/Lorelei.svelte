<script lang="ts">
  import Spoon from '#lib/assets/hero/bg/spoon.webp'
  import Lorelei from '#lib/assets/hero/bg/lorelei.webp'
</script>

<section class="absolute inset-0 overflow-hidden" aria-hidden="true">
  <img
    class="absolute inset-y-0 left-0 h-full w-[60%] object-cover"
    src={Spoon}
    alt=""
    decoding="async"
  />
  <img
    class="absolute inset-y-0 right-0 h-full w-[40%] object-cover"
    src={Lorelei}
    alt=""
    decoding="async"
  />
</section>
