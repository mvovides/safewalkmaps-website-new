import { useEffect, useState, type RefObject } from 'react';

/**
 * Which item of a list the reader has reached: the one crossing a line drawn
 * `at` of the way down the screen, or `null` before the first and after the last.
 *
 * It lets a drawing that stays in view follow the text beside it, on a phone as
 * much as with a mouse. Items name themselves with `data-reading`. The observer
 * watches that line and nothing else, so there is no scroll listener.
 */
export function useReadingLine<T extends string>(
  listRef: RefObject<HTMLElement>,
  at: number,
): T | null {
  const [current, setCurrent] = useState<T | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver !== 'function') return undefined;

    const above = at * 100;
    const crossing = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) crossing.add(target);
          else crossing.delete(target);
        }
        // Two items touch the line at once where they meet; the later one wins.
        const [reached] = [...crossing].sort((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1,
        );
        setCurrent(reached instanceof HTMLElement ? (reached.dataset.reading as T) : null);
      },
      { rootMargin: `-${above}% 0px -${100 - above}% 0px` },
    );
    for (const item of list.querySelectorAll('[data-reading]')) observer.observe(item);
    return () => observer.disconnect();
  }, [listRef, at]);

  return current;
}
