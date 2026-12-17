import { mapPalette } from '@/components/illustrations/mapPalette';
import { ButtonLink } from '@/components/ui/Button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: 'Page not found — SafeWalkMaps',
    description: 'That page does not exist. Head back to SafeWalkMaps.',
    path: '/404',
    noindex: true,
  });

  return (
    <section
      data-nav-theme="dark"
      className="on-navy relative overflow-hidden bg-surface-navy text-white"
    >
      {/* A route that gives up halfway across the map. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 520"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M-600 452H1500M-600 60H1500M150-400V900M750-400V900"
          stroke={mapPalette.night.major}
          strokeOpacity="0.5"
          strokeWidth="12"
        />
        <path d="M150 560V452H360" stroke="var(--brand-green-mid)" strokeWidth="6" />
        <path
          d="M384 452H520"
          stroke="var(--brand-green-mid)"
          strokeOpacity="0.5"
          strokeWidth="4"
          strokeDasharray="1 14"
        />
        <circle cx="360" cy="452" r="8" fill="var(--brand-green-mid)" />
      </svg>
      {/* The streets fade out before the footer, which is the same navy. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface-navy to-surface-navy/0"
      />

      <div className="shell relative flex min-h-[88svh] flex-col items-center justify-center pb-40 pt-32 text-center">
        <h1 className="max-w-[16ch] text-display-lg text-white">This path does not go anywhere.</h1>
        <p className="mt-5 max-w-[30rem] text-body-lg text-navy-200">
          The page has moved or never existed (error 404). The way back is well lit.
        </p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href="/" size="lg" variant="accent">
            Back to the home page
          </ButtonLink>
          <ButtonLink href="/features" variant="inverse" size="lg">
            See the features
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
