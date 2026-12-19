<script lang="ts">
  import figWebm from '#lib/assets/hero/bg/fig.webm';
  import figMp4 from '#lib/assets/hero/bg/fig.mp4';
  import baletWebm from '#lib/assets/hero/bg/balet.webm';
  import baletMp4 from '#lib/assets/hero/bg/balet.mp4';
</script>

<section class="absolute inset-0 overflow-hidden" aria-hidden="true">
  <video
    class="absolute inset-y-0 left-0 h-full w-[60%] object-cover"
    muted
    autoplay
    loop
    playsinline
    disablepictureinpicture
  >
    <source src={figWebm} type="video/webm" />
    <source src={figMp4} type="video/mp4" />
  </video>
  <video
    class="absolute inset-y-0 right-0 h-full w-[40%] object-cover"
    muted
    autoplay
    loop
    playsinline
    disablepictureinpicture
  >
    <source src={baletWebm} type="video/webm" />
    <source src={baletMp4} type="video/mp4" />
  </video>
</section>