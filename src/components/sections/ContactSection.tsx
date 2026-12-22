import { Bug, Mail, MapPinPlus, MessageCircleQuestion, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { cn } from '@/lib/cn';
import { siteConfig } from '@/lib/config';
import { sendContactMessage, validateEmail } from '@/services/waitlist';

type Status = 'idle' | 'submitting' | 'success' | 'error';

/** First words for the message, in plain sight in the box and free to be changed. */
const starters: { label: string; text: string; icon: LucideIcon }[] = [
  { label: 'Question', text: 'I was wondering ', icon: MessageCircleQuestion },
  { label: 'Bug', text: 'Something went wrong when ', icon: Bug },
  { label: 'City', text: 'Please come to ', icon: MapPinPlus },
];

/** Nothing written yet: an empty box, or a starter nobody carried on from. */
function isBlank(message: string): boolean {
  const written = message.trim();
  return !written || starters.some(({ text }) => text.trim() === written);
}

export function ContactSection() {
  const [status, setStatus] = useState<Status>('idle');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [messageError, setMessageError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [simulated, setSimulated] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // The form, and the button that had focus, are gone once this panel replaces them.
  useEffect(() => {
    if (status === 'success') successRef.current?.focus({ preventScroll: true });
  }, [status]);

  // Never writes over something the visitor has typed.
  function start(text: string) {
    const box = messageRef.current;
    if (!box) return;
    if (isBlank(box.value)) box.value = text;
    setMessageError(undefined);
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '');
    const name = String(data.get('name') ?? '');
    const message = String(data.get('message') ?? '');

    const invalidEmail = validateEmail(email);
    const invalidMessage = isBlank(message) ? 'Please add a message.' : undefined;
    setEmailError(invalidEmail);
    setMessageError(invalidMessage);
    setFormError(undefined);
    if (invalidEmail || invalidMessage) {
      formRef.current
        ?.querySelector<HTMLElement>(invalidEmail ? '[name="email"]' : '[name="message"]')
        ?.focus();
      return;
    }

    setStatus('submitting');
    const result = await sendContactMessage({ email, name, message });

    if (result.status === 'ok') {
      setSimulated(result.simulated);
      setStatus('success');
      formRef.current?.reset();
      return;
    }
    setFormError(result.message);
    setStatus('error');
  }

  return (
    <Section id="contact" className="pt-0">
      <div className="grid gap-9 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[1000px]:gap-20">
        <div data-reveal-stagger>
          <h2 className="text-display-md text-ink-primary">Get in touch.</h2>
          <p className="mt-5 max-w-prose text-body-lg text-ink-secondary">
            A question, a bug, or a city you want us to cover next. We read everything, and a person
            replies.
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="tappable mt-7 inline-flex min-h-12 touch-manipulation items-center gap-2.5 rounded-pill border border-line-strong bg-surface px-5 font-medium text-ink-primary hover:border-navy-300 hover:bg-navy-50 active:scale-[0.97] motion-reduce:active:scale-100"
          >
            <Mail aria-hidden="true" className="h-4 w-4 text-navy-700" />
            {siteConfig.contactEmail}
          </a>
        </div>

        <div data-reveal>
          {status === 'success' ? (
            <div
              ref={successRef}
              tabIndex={-1}
              role="status"
              className="rounded-3xl bg-green-50 px-6 py-8 outline-none sm:p-10"
            >
              <h3 className="text-display-sm text-green-900">Message sent.</h3>
              <p className="mt-2.5 text-green-900/80">
                Thanks. A person will read it and write back.
              </p>
              {simulated && (
                <p className="mt-5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-body-sm text-warning-ink">
                  <span className="font-semibold">Development mode. </span>
                  No form backend is configured, so nothing was actually sent.
                </p>
              )}
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-4 min-h-11 font-semibold text-green-900 underline-offset-4 hover:underline"
              >
                Send another
              </button>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={onSubmit}
              noValidate
              className="rounded-3xl bg-surface-secondary px-6 py-8 sm:p-10"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Name" name="name" autoComplete="name" placeholder="Alex" />
                <TextField
                  label="Email address"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  error={emailError}
                  onChange={() => emailError && setEmailError(undefined)}
                />
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <label
                  htmlFor="contact-message"
                  className="text-body-sm font-medium text-ink-secondary"
                >
                  Message
                </label>
                <div role="group" aria-label="Start with" className="flex flex-wrap gap-2 pb-1">
                  {starters.map(({ label, text, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => start(text)}
                      className="tappable inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-body-sm font-medium text-ink-primary hover:border-navy-300 hover:bg-navy-50 active:scale-[0.96] motion-reduce:active:scale-100 sm:px-4"
                    >
                      <Icon
                        aria-hidden="true"
                        className="h-4 w-4 text-navy-700"
                        strokeWidth={1.75}
                      />
                      {label}
                    </button>
                  ))}
                </div>
                <textarea
                  ref={messageRef}
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  aria-invalid={messageError ? true : undefined}
                  aria-describedby={messageError ? 'contact-message-error' : undefined}
                  onChange={() => messageError && setMessageError(undefined)}
                  placeholder="What's on your mind?"
                  className={cn(
                    'w-full resize-y rounded-xl border border-line-strong bg-white px-4 py-3 text-body outline-none transition-[border-color,background-color,box-shadow] duration-base ease-out-expo',
                    'placeholder:text-ink-tertiary focus:border-navy-600 focus:ring-4 focus:ring-navy-600/12',
                    messageError && 'border-danger focus:border-danger focus:ring-danger/15',
                  )}
                />
                {messageError && (
                  <p id="contact-message-error" className="text-caption font-medium text-danger">
                    {messageError}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                variant="primary"
                disabled={status === 'submitting'}
                className="mt-6 w-full sm:w-auto"
              >
                {status === 'submitting' ? 'Sending…' : 'Send message'}
              </Button>

              {formError && (
                <p role="alert" className="mt-4 text-body-sm text-danger">
                  {formError}{' '}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="font-semibold underline underline-offset-4"
                  >
                    {siteConfig.contactEmail}
                  </a>
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
