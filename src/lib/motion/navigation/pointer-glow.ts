export function trackPointer(link: HTMLElement) {
  function update(event: PointerEvent) {
    const rect = link.getBoundingClientRect();

    link.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    link.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  link.addEventListener('pointerenter', update);
  link.addEventListener('pointermove', update);

  return () => {
    link.removeEventListener('pointerenter', update);
    link.removeEventListener('pointermove', update);
  };
}