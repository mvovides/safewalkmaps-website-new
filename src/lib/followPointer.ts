import type { PointerEvent } from 'react';

/** Tells the lamp in a `.lamp-follow` card where the pointer is. */
export function followPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--lamp-x', `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty('--lamp-y', `${event.clientY - box.top}px`);
}
