import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { walkingView } from '@/data/townMap';
import { walkingNow } from '@/data/walking';
import { walks } from '@/data/walks';

import { Device } from './ios/Device';
import { WalkingScreen } from './WalkingScreen';

const LABEL = 'SafeWalkMaps navigating at night';

function renderScreen() {
  return render(
    <Device look="night" label={LABEL} time={walkingNow.clock} interactive={false}>
      <WalkingScreen />
    </Device>,
  );
}

describe('WalkingScreen', () => {
  it('is one picture to a screen reader, named by its label', () => {
    renderScreen();
    expect(screen.getByRole('img', { name: LABEL })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('gives the next turn where the picture of the street ahead has it', () => {
    const { container } = renderScreen();
    expect(container).toHaveTextContent(`${walkingView.metresToTurn} m`);
    expect(container).toHaveTextContent(`Turn left onto ${walkingView.nextStreet}`);
  });

  it('is part of the way along the Safest walk, and its figures agree with each other', () => {
    const { container } = renderScreen();
    const safest = walks.safer;
    expect(walkingNow.walk).toBe(safest);
    expect(container).toHaveTextContent(`${walkingNow.minutesLeft}min left`);
    expect(container).toHaveTextContent(
      `Arrive ${safest.arrive} · ${walkingView.kmToGo.toFixed(1)} km to go`,
    );
    expect(container).toHaveTextContent(`Safety score ${safest.score}`);

    // 1.0 km left of a 2.0 km, 24-minute walk that arrives at 00:05: 12 minutes, so 23:53.
    expect(walkingNow.minutesLeft).toBe(12);
    expect(walkingNow.clock).toBe('23:53');
    expect(container.querySelector('.ios-status-time')).toHaveTextContent('23:53');
  });

  it('keeps Share walk and SOS on screen', () => {
    const { container } = renderScreen();
    expect(container).toHaveTextContent('Share walk');
    expect(container).toHaveTextContent('SOS');
  });
});
