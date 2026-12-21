import { act, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import { useReadingLine } from './useReadingLine';

type Report = (entries: { target: Element; isIntersecting: boolean }[]) => void;

function List() {
  const ref = useRef<HTMLUListElement>(null);
  const current = useReadingLine(ref, 0.6);
  return (
    <>
      <p>reading {current ?? 'nothing'}</p>
      <ul ref={ref}>
        <li data-reading="first">one</li>
        <li data-reading="second">two</li>
      </ul>
    </>
  );
}

describe('useReadingLine', () => {
  it('names the item on the line, the later one where two meet, and nothing past the end', () => {
    let report!: Report;
    const options: IntersectionObserverInit[] = [];
    // Put back below: the test setup installs a stub of its own.
    const original = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class {
      constructor(callback: Report, init: IntersectionObserverInit) {
        report = callback;
        options.push(init);
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;

    try {
      render(<List />);
      expect(options[0]?.rootMargin).toBe('-60% 0px -40% 0px');
      expect(screen.getByText('reading nothing')).toBeInTheDocument();

      const [first, second] = screen.getAllByRole('listitem') as [HTMLElement, HTMLElement];
      act(() => report([{ target: first, isIntersecting: true }]));
      expect(screen.getByText('reading first')).toBeInTheDocument();

      act(() => report([{ target: second, isIntersecting: true }]));
      expect(screen.getByText('reading second')).toBeInTheDocument();

      act(() =>
        report([
          { target: first, isIntersecting: false },
          { target: second, isIntersecting: false },
        ]),
      );
      expect(screen.getByText('reading nothing')).toBeInTheDocument();
    } finally {
      globalThis.IntersectionObserver = original;
    }
  });
});
