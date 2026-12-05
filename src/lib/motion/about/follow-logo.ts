import type { Attachment } from 'svelte/attachments';


// Записывает в элемент левый край и размер лого как --logo-left и --logo-size.
export const followLogo: Attachment<HTMLElement> = (element) => {
  const logo = document.querySelector<HTMLElement>(
    '[data-navigation-logo]'
  );


  if (!logo) return;


  const sync = () => {
    const style = getComputedStyle(logo);


    element.style.setProperty('--logo-left', style.left);
    element.style.setProperty('--logo-size', style.width);
  };


  sync();


  const resize = new ResizeObserver(sync);
  const mutation = new MutationObserver(sync);


  resize.observe(logo);
  mutation.observe(logo, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', sync);


  return () => {
    resize.disconnect();
    mutation.disconnect();
    window.removeEventListener('resize', sync);
  };
};