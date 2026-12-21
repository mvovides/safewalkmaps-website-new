import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { conceptById, concepts, type ConceptId } from '../showcase/catalogue';
import { walks, type WalkKey } from '../town/walks';

function Harness({ id }: { id: ConceptId }) {
  const [walk, setWalk] = useState<WalkKey>('safer');
  const { Screen } = conceptById(id);
  return (
    <>
      <output>{walk}</output>
      <Screen walk={walk} onWalkChange={setWalk} look="night" />
    </>
  );
}

const chosen = () => screen.getByRole('status').textContent;

describe.each(concepts)('concept $number, $name', ({ id }) => {
  it('names all three routes, and shows the time and score of the chosen one', () => {
    const { container } = render(<Harness id={id} />);
    for (const { name } of Object.values(walks)) {
      expect(container).toHaveTextContent(name);
    }
    expect(container).toHaveTextContent(`${walks.safer.minutes}`);
    expect(container).toHaveTextContent(`${walks.safer.score}`);
    expect(container).toHaveTextContent('Home');
  });
});

describe('choosing a route', () => {
  it.each(['quiet', 'lamplight', 'side-by-side', 'homeward'] as const)(
    'is a press of a button in %s',
    async (id) => {
      render(<Harness id={id} />);
      const routes = screen.getByRole('group', { name: /routes/i });
      const fastest = within(routes).getByRole('button', { name: /fastest/i });
      expect(fastest).toHaveAttribute('aria-pressed', 'false');
      await userEvent.click(fastest);
      expect(chosen()).toBe('fastest');
      expect(fastest).toHaveAttribute('aria-pressed', 'true');
    },
  );

  it('is a slider in Skyline, and stops at both ends', async () => {
    render(<Harness id="skyline" />);
    const slider = screen.getByRole('slider', { name: /fastest to safest/i });
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(chosen()).toBe('safer');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(chosen()).toBe('fastest');
    expect(slider).toHaveAttribute('aria-valuetext', expect.stringContaining('21 minutes'));
  });
});

describe('the walk, stretch by stretch', () => {
  it.each(['lamplight', 'homeward'] as const)(
    'opens on the lowest stretch in %s, and goes back to it for a new route',
    async (id) => {
      render(<Harness id={id} />);
      const slider = screen.getByRole('slider', { name: /stretch by stretch/i });
      expect(slider).toHaveAttribute('aria-valuetext', 'Station Road, scores 71');

      slider.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(slider).toHaveAttribute('aria-valuetext', 'Station Road, scores 79');

      await userEvent.click(screen.getByRole('button', { name: /fastest/i }));
      expect(slider).toHaveAttribute('aria-valuetext', 'Meadow Park path, scores 34');
    },
  );
});

describe('the sheet', () => {
  it('steps through its stops from the keyboard and holds at the last', async () => {
    const { container } = render(<Harness id="side-by-side" />);
    const height = () => container.querySelector<HTMLElement>('.ios-sheet')!.style.height;
    const middle = height();
    screen.getByRole('button', { name: /sheet larger/i }).focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(parseFloat(height())).toBeGreaterThan(parseFloat(middle));
    await userEvent.keyboard('{ArrowDown}');
    expect(height()).toBe(middle);
  });
});
