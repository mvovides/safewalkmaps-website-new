import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithRouter } from '@/test/renderWithRouter';

import { RouteChoiceSection } from './RouteChoiceSection';

describe('the phone in the route choice section', () => {
  it('exposes its route buttons, which change the route in the panel beside it', async () => {
    renderWithRouter(<RouteChoiceSection />);
    const phone = screen.getByRole('group', { name: /SafeWalkMaps showing the/ });
    const fastest = within(phone).getByRole('button', { name: /fastest/i });

    expect(fastest).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(fastest);

    expect(fastest).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /fastest/i })).toHaveAttribute('aria-selected', 'true');
  });
});
