import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as WaitlistService from '@/services/waitlist';
import { joinWaitlist, sendContactMessage } from '@/services/waitlist';
import { renderWithRouter } from '@/test/renderWithRouter';

import { ContactSection } from './ContactSection';
import { WaitlistSection } from './WaitlistSection';

vi.mock('@/services/waitlist', async (importOriginal) => ({
  ...(await importOriginal<typeof WaitlistService>()),
  joinWaitlist: vi.fn(),
  sendContactMessage: vi.fn(),
}));

const email = () => screen.getByRole('textbox', { name: /email address/i });

beforeEach(() => {
  vi.mocked(joinWaitlist).mockReset();
  vi.mocked(sendContactMessage).mockReset();
});

describe('waitlist form', () => {
  const submit = () => screen.getByRole('button', { name: /join the waitlist/i });

  it('moves focus to the email field when it is not valid', async () => {
    renderWithRouter(<WaitlistSection />);
    await userEvent.click(submit());

    expect(email()).toHaveFocus();
    expect(email()).toHaveAccessibleDescription('Please enter your email address.');
    expect(joinWaitlist).not.toHaveBeenCalled();
  });

  it('moves focus to the confirmation that replaces the form', async () => {
    vi.mocked(joinWaitlist).mockResolvedValue({ status: 'ok', simulated: false });
    renderWithRouter(<WaitlistSection />);
    await userEvent.type(email(), 'a@example.com');
    await userEvent.click(submit());

    await waitFor(() => expect(screen.getByRole('status')).toHaveFocus());
    expect(screen.getByRole('status')).toHaveTextContent('You are on the list.');
    expect(screen.queryByText(/development mode/i)).not.toBeInTheDocument();
  });

  it('keeps what was typed and offers an email address when sending fails', async () => {
    vi.mocked(joinWaitlist).mockResolvedValue({ status: 'error', message: 'It did not send.' });
    renderWithRouter(<WaitlistSection />);
    await userEvent.type(email(), 'a@example.com');
    await userEvent.click(submit());

    expect(await screen.findByRole('link', { name: /@/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:/),
    );
    expect(email()).toHaveValue('a@example.com');
  });
});

describe('contact form', () => {
  const submit = () => screen.getByRole('button', { name: /send message/i });

  it('moves focus to the first field that needs attention', async () => {
    renderWithRouter(<ContactSection />);
    await userEvent.click(submit());
    expect(email()).toHaveFocus();

    await userEvent.type(email(), 'a@example.com');
    await userEvent.click(submit());
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
    expect(sendContactMessage).not.toHaveBeenCalled();
  });

  it('moves focus to the confirmation that replaces the form', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'ok', simulated: false });
    renderWithRouter(<ContactSection />);
    await userEvent.type(email(), 'a@example.com');
    await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), 'Hello');
    await userEvent.click(submit());

    await waitFor(() => expect(screen.getByRole('status')).toHaveFocus());
  });

  it('starts the message for you, without writing over what is there', async () => {
    renderWithRouter(<ContactSection />);
    const message = screen.getByRole('textbox', { name: 'Message' });

    await userEvent.click(screen.getByRole('button', { name: 'City' }));
    expect(message).toHaveFocus();
    expect(message).toHaveValue('Please come to ');

    await userEvent.click(screen.getByRole('button', { name: 'Bug' }));
    expect(message).toHaveValue('Something went wrong when ');

    await userEvent.type(message, 'I opened the map');
    await userEvent.click(screen.getByRole('button', { name: 'City' }));
    expect(message).toHaveValue('Something went wrong when I opened the map');
  });

  it('does not send a starter nobody finished', async () => {
    renderWithRouter(<ContactSection />);
    await userEvent.type(email(), 'a@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Question' }));
    await userEvent.click(submit());

    expect(sendContactMessage).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveAccessibleDescription(
      /add a message/i,
    );
  });
});
