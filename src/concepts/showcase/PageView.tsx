import { useLayoutEffect, useRef, useState } from 'react';

import { writeAddress, type Showing } from './address';
import type { Concept } from './catalogue';

type FrameProps = { title: string; src: string; width: number; height: number };

/** A page at its real width, scaled down to fit, so its own breakpoints apply. */
function Frame({ title, src, width, height }: FrameProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = box.current!;
    const fit = () => setScale(Math.min(1, element.clientWidth / width));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={box}
      className="overflow-hidden rounded-card bg-surface-navy"
      style={{ height: height * scale }}
    >
      <iframe
        title={title}
        src={src}
        className="block origin-top-left border-0"
        style={{ width, height, transform: `scale(${scale})` }}
      />
    </div>
  );
}

/** A concept where it would be used: in the landing page's hero, on a desktop and a phone. */
export function PageView({ showing, concept }: { showing: Showing; concept: Concept }) {
  const src = `${window.location.pathname}${writeAddress(showing)}&embed=1`;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
      <figure className="hidden min-[900px]:block">
        <Frame
          title={`${concept.name} in the landing page, on a desktop`}
          src={src}
          width={1440}
          height={900}
        />
        <figcaption className="mt-3 text-body-sm text-ink-tertiary">
          Desktop, 1440 wide. It works here too: choose a route on the phone.
        </figcaption>
      </figure>
      <figure className="mx-auto w-full max-w-[24.375rem]">
        <Frame
          title={`${concept.name} in the landing page, on a phone`}
          src={src}
          width={390}
          height={1350}
        />
        <figcaption className="mt-3 text-body-sm text-ink-tertiary">Phone, 390 wide.</figcaption>
      </figure>
    </div>
  );
}
