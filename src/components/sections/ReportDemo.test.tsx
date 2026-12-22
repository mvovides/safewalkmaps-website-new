import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ReportDemo } from './ReportDemo';

const reports = () =>
  within(screen.getByRole('list', { name: /example reports/i }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);

const sendButton = () => screen.getByRole('button', { name: /report it|reported/i });

describe('ReportDemo', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('says that nothing is sent', () => {
    render(<ReportDemo />);
    expect(screen.getByText(/nothing is sent/i)).toBeInTheDocument();
  });

  it('does nothing until a kind of report is picked', () => {
    render(<ReportDemo />);
    const before = reports();

    expect(sendButton()).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(sendButton());

    expect(reports()).toEqual(before);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('puts the new report first, as of now, and keeps the list the same length', () => {
    render(<ReportDemo />);
    const before = reports();

    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    expect(screen.getByRole('button', { name: 'Closed' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(sendButton());

    expect(reports()).toEqual(['Pavement closedNow', ...before.slice(0, 2)]);
    expect(screen.getByRole('status')).toHaveTextContent(/pavement closed: added/i);
    expect(screen.getByRole('button', { name: 'Closed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('is ready for another report after a moment', () => {
    render(<ReportDemo />);
    fireEvent.click(screen.getByRole('button', { name: 'Light out' }));
    fireEvent.click(sendButton());
    expect(sendButton()).toHaveTextContent('Reported');

    act(() => vi.advanceTimersByTime(2000));
    expect(sendButton()).toHaveTextContent('Report it');
  });
});
