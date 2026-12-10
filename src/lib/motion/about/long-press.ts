interface LongPressOptions {
  delay?: number;
  tolerance?: number;
  query: string;
  canStart: () => boolean;
  onPress: (id: string, item: HTMLElement) => void;
}

export function createLongPress({
  delay = 450,
  tolerance = 10,
  query,
  canStart,
  onPress
}: LongPressOptions) {
  let suppressClick = false;

  function attach(id: string) {
    return (item: HTMLElement) => {
      let timer: number | undefined;
      let startX = 0;
      let startY = 0;

      const cancel = () => {
        window.clearTimeout(timer);
        timer = undefined;
      };

      const onDown = (event: PointerEvent) => {
        suppressClick = false;

        if (event.pointerType !== 'touch') return;
        if (!window.matchMedia(query).matches || !canStart()) return;

        startX = event.clientX;
        startY = event.clientY;

        timer = window.setTimeout(() => {
          timer = undefined;
          suppressClick = true;
          onPress(id, item);
        }, delay);
      };

      const onMove = (event: PointerEvent) => {
        if (timer === undefined) return;

        if (Math.hypot(event.clientX - startX, event.clientY - startY) > tolerance) {
          cancel();
        }
      };

      const onContextMenu = (event: Event) => event.preventDefault();

      item.addEventListener('pointerdown', onDown);
      item.addEventListener('pointermove', onMove);
      item.addEventListener('pointerup', cancel);
      item.addEventListener('pointercancel', cancel);
      item.addEventListener('contextmenu', onContextMenu);

      return () => {
        cancel();
        item.removeEventListener('pointerdown', onDown);
        item.removeEventListener('pointermove', onMove);
        item.removeEventListener('pointerup', cancel);
        item.removeEventListener('pointercancel', cancel);
        item.removeEventListener('contextmenu', onContextMenu);
      };
    };
  }

  function consumeClick() {
    const was = suppressClick;
    suppressClick = false;

    return was;
  }

  return { attach, consumeClick };
}