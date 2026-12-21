import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ConceptsPage } from './ConceptsPage';
import { concepts } from './showcase/catalogue';

beforeEach(() => window.history.replaceState(null, '', '/concepts.html'));

const phone = (name: string) =>
  screen.getByRole('group', { name: new RegExp(`concept .*${name}`, 'i') });

describe('the concept showcase', () => {
  it('shows all five phones, and says which one is recommended', () => {
    render(<ConceptsPage />);
    for (const { name } of concepts) expect(phone(name)).toBeInTheDocument();
    expect(screen.getAllByText('Recommended')).toHaveLength(1);
  });

  it('carries a route chosen on one phone to the rest', async () => {
    render(<ConceptsPage />);
    await userEvent.click(within(phone('Quiet')).getByRole('button', { name: /balanced/i }));
    expect(within(phone('Homeward')).getByRole('button', { name: /balanced/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(window.location.search).toContain('route=balanced');
  });

  it('switches every phone to one appearance', async () => {
    const { container } = render(<ConceptsPage />);
    const looks = () =>
      [...container.querySelectorAll('.ios-screen')].map((node) => node.getAttribute('data-look'));
    expect(new Set(looks())).toEqual(new Set(['day', 'night']));
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }));
    expect(new Set(looks())).toEqual(new Set(['night']));
  });

  it('opens one concept with its notes', async () => {
    render(<ConceptsPage />);
    await userEvent.click(screen.getByRole('button', { name: /look closer at skyline/i }));
    expect(screen.getByRole('heading', { name: '4. Skyline' })).toBeInTheDocument();
    expect(screen.getAllByRole('group', { name: /working example/i })).toHaveLength(1);
  });
});
