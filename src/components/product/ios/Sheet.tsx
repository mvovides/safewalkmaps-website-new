import { useRef, useState, type ReactNode } from 'react';

import { settle } from './detents';

/** How much of a drag past the last stop still moves the sheet. */
const RUBBER = 0.22;

export type SheetProps = {
  /** The heights it rests at, shortest first, as in `.presentationDetents`. */
  detents: number[];
  detent: number;
  onDetentChange: (index: number) => void;
  children: ReactNode;
  className?: string;
};

/**
 * A floating iOS sheet with detents.
 *
 * It is dragged by its grabber, follows the finger without re-rendering, gives a little
 * past its last stop, and settles on the stop a flick was heading for. The grabber is
 * also a button and answers the arrow keys.
 */
export function Sheet({ detents, detent, onDetentChange, children, className }: SheetProps) {
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; height: number; scale: number; moved: boolean } | null>(null);
  const speed = useRef({ y: 0, time: 0, velocity: 0 });
  const [dragging, setDragging] = useState(false);
  const height = detents[detent] ?? detents[0] ?? 0;
  const last = detents.length - 1;

  const heightAt = (clientY: number) => {
    const from = drag.current!;
    const wanted = from.height + (from.y - clientY) / from.scale;
    const shortest = detents[0]!;
    const tallest = detents[last]!;
    if (wanted > tallest) return tallest + (wanted - tallest) * RUBBER;
    if (wanted < shortest) return shortest - (shortest - wanted) * RUBBER;
    return wanted;
  };

  const finish = (clientY: number, cancelled: boolean) => {
    const from = drag.current;
    if (!from || !sheet.current) return;
    const released = heightAt(clientY);
    drag.current = null;
    setDragging(false);
    // A press that never moved is a tap, which the click handler deals with.
    if (!from.moved) return;
    const next = cancelled ? detent : settle(detents, released, speed.current.velocity);
    sheet.current.style.height = `${detents[next]}px`;
    onDetentChange(next);
  };

  return (
    <div
      ref={sheet}
      className={`ios-sheet ios-glass ${className ?? ''}`}
      style={{ height }}
      data-dragging={dragging || undefined}
    >
      <button
        type="button"
        className="ios-grabber"
        aria-label={detent === last ? 'Make the sheet smaller' : 'Make the sheet larger'}
        onPointerDown={(event) => {
          const box = sheet.current!.getBoundingClientRect();
          drag.current = {
            y: event.clientY,
            height,
            scale: box.width / sheet.current!.offsetWidth || 1,
            moved: false,
          };
          speed.current = { y: event.clientY, time: event.timeStamp, velocity: 0 };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const from = drag.current;
          if (!from || !sheet.current) return;
          if (!from.moved && Math.abs(event.clientY - from.y) < 4) return;
          if (!from.moved) {
            from.moved = true;
            setDragging(true);
          }
          const elapsed = event.timeStamp - speed.current.time;
          if (elapsed > 0) {
            const velocity = (speed.current.y - event.clientY) / from.scale / elapsed;
            speed.current = { y: event.clientY, time: event.timeStamp, velocity };
          }
          sheet.current.style.height = `${heightAt(event.clientY)}px`;
        }}
        onPointerUp={(event) => finish(event.clientY, false)}
        onPointerCancel={(event) => finish(event.clientY, true)}
        onClick={(event) => {
          // After a drag the browser still sends a click; only a real tap, or a key, steps on.
          const isKey = event.detail === 0;
          const still = Math.abs(event.clientY - speed.current.y) < 1 && !speed.current.velocity;
          if (isKey || still) onDetentChange(detent === last ? 0 : detent + 1);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
          event.preventDefault();
          const step = event.key === 'ArrowUp' ? 1 : -1;
          onDetentChange(Math.min(last, Math.max(0, detent + step)));
        }}
      />
      {children}
    </div>
  );
}
