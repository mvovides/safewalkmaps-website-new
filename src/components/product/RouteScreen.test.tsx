import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import type { RouteKey } from '@/data/city';
import { walkKeys, walks } from '@/data/walks';

import { RouteScreen } from './RouteScreen';

function Harness({ from = 'safer' }: { from?: RouteKey }) {
  const [route, setRoute] = useState<RouteKey>(from);
  return <RouteScreen route={route} onRouteChange={setRoute} />;
}

const button = (name: RegExp) =>
  within(screen.getByRole('group', { name: 'Routes' })).getByRole('button', { name });
const ribbon = () => screen.getByRole('slider', { name: /stretch by stretch/i });

describe('RouteScreen', () => {
  it('shows the time, distance and score of all three routes at once', () => {
    render(<Harness />);
    for (const key of walkKeys) {
      const { name, minutes, km, score } = walks[key];
      const route = button(new RegExp(name));
      expect(route).toHaveTextContent(`${minutes}min`);
      expect(route).toHaveTextContent(`${km.toFixed(1)} km`);
      expect(route).toHaveTextContent(`Safety score ${score}`);
    }
  });

  it('chooses a route, and moves the arrival time and the reasons with it', async () => {
    const { container } = render(<Harness />);
    expect(container).toHaveTextContent('Arrive 00:05');

    await userEvent.click(button(/fastest/i));

    expect(button(/fastest/i)).toHaveAttribute('aria-pressed', 'true');
    expect(button(/safest/i)).toHaveAttribute('aria-pressed', 'false');
    expect(container).toHaveTextContent('Arrive 00:02');
    expect(container).toHaveTextContent('Why Fastest scores 61');
  });

  it('names the lowest stretch of a walk without being asked', async () => {
    const { container } = render(<Harness />);
    expect(ribbon()).toHaveAttribute('aria-valuetext', 'Station Road, scores 71');
    expect(container).toHaveTextContent('Station Road, older lighting data');

    await userEvent.click(button(/balanced/i));
    expect(ribbon()).toHaveAttribute('aria-valuetext', 'Park Row, scores 58');
  });

  it('steps along the walk from the keyboard, and stops at its ends', async () => {
    render(<Harness />);
    ribbon().focus();
    await userEvent.keyboard('{ArrowLeft>8/}');
    expect(ribbon()).toHaveAttribute('aria-valuenow', '1');
    await userEvent.keyboard('{ArrowRight>40/}');
    expect(ribbon()).toHaveAttribute('aria-valuenow', `${walks.safer.scores.length}`);
  });

  it('pulls the sheet up and down from the keyboard', async () => {
    render(<Harness />);
    screen.getByRole('button', { name: 'Make the sheet larger' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Make the sheet smaller' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Make the sheet larger' })).toHaveFocus();
  });

  it('offers nothing that does not work', () => {
    render(<Harness />);
    expect(screen.queryByRole('button', { name: /start walking/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });
});
