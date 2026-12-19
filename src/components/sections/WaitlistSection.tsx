import { Check } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { LampCard } from '@/components/ui/LampCard';
import { TextField } from '@/components/ui/TextField';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { siteConfig } from '@/lib/config';
import { joinWaitlist, validateEmail } from '@/services/waitlist';

type Status = 'idle' | 'submitting' | 'success' | 'error';

/** The ask. One field is needed; the other two help and say so. */
export function WaitlistSection() {
  const [status, setStatus] = useState<Status>('idle');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [simulated, setSimulated] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const liveRegionId = useId();
  const reduced = useReducedMotion();

  // The form, and the button that had focus, are gone once this panel replaces them.
  useEffect(() => {
    if (status === 'success') successRef.current?.focus({ preventScroll: true });
  }, [status]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '');
    const name = String(data.get('name') ?? '');
    const city = String(data.get('city') ?? '');

    const invalid = validateEmail(email);
    setEmailError(invalid);
    setFormError(undefined);
    if (invalid) {
      formRef.current?.querySelector<HTMLInputElement>('[name="email"]')?.focus();
      return;
    }

    setStatus('submitting');
    const result = await joinWaitlist({ email, name, city });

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
    <section id="waitlist" className="bg-surface pb-section">
      <div className="shell">
        <LampCard className="grid gap-10 px-6 py-12 sm:px-12 sm:py-16 min-[1000px]:grid-cols-2 min-[1000px]:items-center min-[1000px]:gap-20 min-[1000px]:px-20 min-[1000px]:py-20">
          <div>
            <h2 className="text-display-lg text-white">Coming to iPhone.</h2>
            <p className="mt-5 max-w-[30rem] text-body-lg text-navy-200">
              Join the list and you will get one email when it is ready. Tell us your city and it
              helps decide where we go after {siteConfig.betaCities.join(' and ')}.
            </p>
          </div>

          {status === 'success' ? (
            <div ref={successRef} tabIndex={-1} className="outline-none" role="status">
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-12 w-12 place-items-center rounded-full bg-green-400 text-navy-900',
                  !reduced && 'animate-fade-rise',
                )}
              >
                <Check className="h-6 w-6" strokeWidth={3} />
              </span>
              <h3 className="mt-5 text-display-sm text-white">You are on the list.</h3>
              <p className="mt-2 text-navy-200">
                We will email you when the iOS build is ready, and not before.
              </p>

              {simulated && (
                <p className="mt-5 rounded-lg bg-warning-soft px-4 py-3 text-body-sm text-warning-ink">
                  <span className="font-semibold">Development mode. </span>
                  No form backend is configured, so this signup was simulated and nothing was sent.
                  Set <code className="font-mono text-caption">VITE_WEB3FORMS_ACCESS_KEY</code> to
                  deliver submissions.
                </p>
              )}

              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-4 min-h-11 font-semibold text-green-300 underline-offset-4 hover:underline"
              >
                Add another email
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate aria-label="iOS waitlist">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  inverse
                  className="sm:col-span-2"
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
                <TextField inverse label="Name" name="name" autoComplete="given-name" />
                <TextField inverse label="City" name="city" autoComplete="address-level2" />
              </div>

              <Button
                type="submit"
                size="lg"
                variant="accent"
                disabled={status === 'submitting'}
                className="mt-6 w-full sm:w-auto"
              >
                {status === 'submitting' ? 'Joining…' : 'Join the waitlist'}
              </Button>

              <p
                id={liveRegionId}
                role="alert"
                aria-live="polite"
                className={cn(
                  'mt-4 text-body-sm text-[color:var(--danger-on-navy)]',
                  !formError && 'sr-only',
                )}
              >
                {formError}
                {formError && (
                  <>
                    {' '}
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      {siteConfig.contactEmail}
                    </a>
                  </>
                )}
              </p>

              <p className="mt-4 text-caption text-navy-200">
                We only email you about SafeWalkMaps. Read the{' '}
                <Link to="/privacy" className="underline underline-offset-4 hover:text-white">
                  privacy policy
                </Link>
                .
              </p>
            </form>
          )}
        </LampCard>
      </div>
    </section>
  );
}
