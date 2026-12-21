import { Plus } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

export type AccordionItem = {
  id: string;
  question: string;
  answer: string[];
};

type RowProps = {
  item: AccordionItem;
  open: boolean;
  onToggle: () => void;
  headingLevel: NonNullable<AccordionProps['headingLevel']>;
};

function AccordionRow({ item, open, onToggle, headingLevel: Heading }: RowProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const baseId = useId().replace(/:/g, '');
  const panelId = `faq-panel-${baseId}`;
  const buttonId = `faq-trigger-${baseId}`;

  // Measure rather than relying on `grid-template-rows: 0fr` so the transition
  // is identical on older Safari, and re-measure when the viewport reflows text.
  const measure = useCallback(() => {
    if (panelRef.current) setHeight(panelRef.current.scrollHeight);
  }, []);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver !== 'function' || !panelRef.current) {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <div id={item.id} className="accordion-row">
      <Heading>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full touch-manipulation items-center justify-between gap-5 px-5 py-5 text-left transition-colors duration-base focus-visible:rounded-3xl focus-visible:outline-offset-[-5px] active:bg-navy-800/5 sm:px-7 sm:py-6"
        >
          <span className="text-body-lg font-semibold text-ink-primary">{item.question}</span>
          <span
            aria-hidden="true"
            className={cn(
              'grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-spring-snappy ease-spring',
              open
                ? 'rotate-[135deg] bg-green-500 text-navy-900'
                : 'bg-surface text-navy-700 group-hover:bg-navy-100',
            )}
          >
            <Plus className="h-4 w-4" strokeWidth={2.25} />
          </span>
        </button>
      </Heading>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        style={{ height: open ? height : 0 }}
        className="overflow-hidden transition-[height] duration-spring-snappy ease-spring"
      >
        <div
          ref={panelRef}
          aria-hidden={!open}
          className={cn(
            'max-w-prose-lg space-y-4 px-5 pb-6 text-ink-secondary transition-opacity sm:px-7 sm:pb-7',
            // The words wait for the panel to make room, and leave before it closes.
            open ? 'opacity-100 delay-100 duration-slow' : 'opacity-0 duration-fast',
          )}
        >
          {item.answer.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export type AccordionProps = {
  items: AccordionItem[];
  className?: string;
  /** Id of an item to open: on first render, and again whenever it changes. */
  openId?: string;
  /** Heading level wrapping each question: one below the title over the list. */
  headingLevel?: 'h2' | 'h3' | 'h4';
};

/**
 * A list of questions that open in place.
 *
 * Each one opens and closes on its own. Closing the last one when the next is
 * opened would move the question just tapped, which on a phone can carry it off
 * the screen.
 *
 * The panel stays mounted so the height transition can run (a transition
 * cannot start from `display: none`), and the answer is marked `aria-hidden`
 * while collapsed so screen readers do not read text the eye cannot see.
 * Answers are non-interactive prose, so nothing focusable is left in the
 * collapsed panel.
 */
export function Accordion({ items, className, openId, headingLevel = 'h3' }: AccordionProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(openId ? [openId] : []));

  useEffect(() => {
    if (openId) setOpen((current) => new Set(current).add(openId));
  }, [openId]);

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className={cn('overflow-hidden rounded-3xl bg-surface-secondary', className)}>
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          open={open.has(item.id)}
          headingLevel={headingLevel}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </div>
  );
}
