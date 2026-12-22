# Implementation progress

**Current state (2026-12-22).** `main` holds the "After dark" rebuild and the favicon fix. Branch
`website-improvement` reworks the phone navigation, adds a Home item, and redesigns the Safety
score, Features, About and FAQ pages; it is not merged, and passes lint, type-check,
375 tests and a production build. What is still open before the site can replace the live one is
in [`before-launch.md`](before-launch.md).

**Waiting on a decision:** which map the iOS app will use. See section 7 of
[`before-launch.md`](before-launch.md).

The newest work is described last, under
[The walking screen, and lit roads that show](#the-walking-screen-and-lit-roads-that-show).
Everything between here and there is the history of earlier passes. Where it mentions GSAP,
Inter or Instrument Sans, pinned safety layers or a final call-to-action section, it is
describing code that the rebuild replaced.

## Complete

| Area             | State                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toolchain        | Vite + React 18 + TypeScript + Tailwind 3, ESLint, Prettier, Vitest. `lint`, `typecheck`, `test` and `build` all pass clean.                                               |
| Design system    | Tokens as data in `src/theme/tokens.ts`, emitted as CSS custom properties. After dark palette, Red Hat Display and Red Hat Text. Contrast checked and noted in the config. |
| Brand marks      | Icon traced from `safewalkmaps_logo.svg`; wordmark set as live text matching the horizontal lockup, in a bundled subset of Inter ExtraBold.                                |
| Homepage         | The opening, the hero, the map key, the two-route comparison, four feature cards and the waitlist. Real copy throughout.                                                   |
| Motion           | No animation library. A scroll-driven opening written for this site, one reveal observer, CSS transitions. A still alternative under reduced motion.                       |
| Product mockups  | The route screen and the walking screen, both over a drawn 3D city at night, at iPhone proportions.                                                                        |
| Forms            | Waitlist and contact, with validation, loading, success and error states, behind a transport-agnostic service.                                                             |
| Supporting pages | `/safety-score`, `/features`, `/about`, `/faq`, `/privacy` and `/terms`, which with `/` make the seven public routes, plus a 404 that answers with a real 404 status.      |
| SEO              | One HTML file per page with its own title, description, canonical link and share tags. JSON-LD (`FAQPage` is in the `/faq` file itself), robots, sitemap, manifest.        |
| Assets           | Favicon set, PWA icons, 1200×630 social preview in the new look, all generated from the logo.                                                                              |
| Deployment       | Vercel and Netlify configuration committed. The Vercel rules are untested on Vercel itself; see `before-launch.md`.                                                        |

## Mobile pass

Measured on a 4x-throttled phone profile (390 x 844), production build:

|                                    | Before       | After        |
| ---------------------------------- | ------------ | ------------ |
| Frames over 32ms, full-page scroll | 81           | 5            |
| Worst frame                        | 83ms         | 33ms         |
| Long tasks                         | 1            | 0            |
| p99 frame time                     | 33ms         | 17ms         |
| Total scroll length                | 28.2 screens | 26.8 screens |

What changed, and why:

- **Inter was never loading.** The font stack said `InterVariable`; the package registers
  `Inter Variable`. The whole site had been rendering in a system fallback.
- **An SVG Gaussian blur sat behind an animating path.** The route halo re-blurred every
  frame. Replaced with two stacked translucent strokes.
- **25 infinite animations ran at once.** Decorative map pulses now stand down below `lg`
  and leave a static halo.
- **Pinned stories were too long on a phone.** Tuned via `--signal-step` and `--hero-intro`
  to roughly one thumb flick per beat.
- **Scrub lag was tuned for a wheel.** `scrubFor()` drops it to 0.35 on touch.
- **Reveals outlasted the gesture.** Shorter and closer below `lg`.
- **No press feedback on touch.** Added `:active` states and `touch-action: manipulation`.
- **Tap targets.** The phone mockup's segmented control gets a pseudo-element hit area past
  44px; footer navigation links went from 24px to 40px. Inline links inside sentences were
  left alone — WCAG 2.5.8 exempts them.
- **A blank viewport between the hero intro and the hero.** The composition now scrolls away
  intact rather than fading into an empty stage.

Two things were measured and then _not_ changed: removing the header's backdrop blur made
frame timing slightly worse (run-to-run noise dominates — it is not a bottleneck), and the
static heat-blob filter on the safety map is rasterised once, so it stays.

## Apple-design pass

Branch: `refactor/apple-motion-materials`. A refinement pass against Apple's interface
guidance (chiefly _Designing Fluid Interfaces_, WWDC 2018), not a rebuild — the type scale,
reduced-motion coverage and compositor-friendly reveals from the earlier work were already
sound and were left alone.

### A spring vocabulary

The motion system was entirely decelerating cubic-beziers. A bezier cannot express a spring:
no overshoot, and the wrong tail shape. Three springs are now generated from spring physics
by `scripts/generate-spring-easings.mjs` and sampled into CSS `linear()`:

| Token                      | Damping | Response | Settles | Used for                                           |
| -------------------------- | ------- | -------- | ------- | -------------------------------------------------- |
| `--ease-spring`            | 1.0     | 0.4s     | 588ms   | Reveals, repositioning, press release              |
| `--duration-spring-snappy` | 1.0     | 0.3s     | 441ms   | Tab pill, chevron, nav indicator, menu glyph       |
| `--ease-spring-sheet`      | 0.8     | 0.3s     | 405ms   | The mobile sheet — the one place overshoot belongs |

A critically damped spring's normalised curve is invariant under time scaling, so the first
two share one easing and differ only in duration. That is also why the phone's 460ms reveal
override is still a real spring rather than a truncated one.

`linear()` sits behind `@supports`; browsers without it keep the existing beziers.

### What changed

- **Press response.** Every tappable control engaged its press over 240ms. The new
  `.tappable` class makes it asymmetric — 90ms in, 320ms out on a spring — because lag on
  the way down is the one latency that reads as the interface being dead.
- **A real bug: the hero's primary CTA had no press feedback at all.** `useMagnetic` wrote
  an inline `transform`, which replaces the property wholesale and silently killed
  `active:scale`. Now writes `translate`, which composes.
- **Four animations drove layout properties** — the nav indicator (`left`/`width`), the menu
  glyph (`top`), the signal weight bars (`width`, while a pinned section is scrubbed) and
  several `transition-all` declarations. All now transform-only or scoped.
- **The header is glass with a soft edge, not a bar with a rule.** The material moved to its
  own layer, extends 28px past the bar and is masked to nothing, so content dissolves into
  the chrome. The fade is dropped while the mobile sheet is attached, where there is no
  content boundary to soften.
- **The mobile sheet materialises** — blur ramps with the scale and the slide, on the
  under-damped spring. Its blur is heavier than the bar's, because a bigger surface should
  read as thicker.
- **Vibrancy on the nav labels.** Brand navy at 75% alpha instead of flat grey, so they pick
  up what is behind them. Contrast goes up, not down: 7.7:1 against white, from 6.5:1.
- **The status pill is no longer glass.** It sat inside the sheet's glass in one of its three
  placements, and a light translucent surface on another loses legibility.

### Accessibility

`prefers-reduced-motion` was already handled. The two settings that govern translucency were
not, and the site leans on `backdrop-filter` throughout:

- **`prefers-reduced-transparency`** — blur comes off, surfaces go solid, the bar gets a real
  border in place of its soft edge. Blurs are matched by attribute substring rather than
  enumerated, so one added later cannot be missed. The phone mockups are deliberately exempt:
  they are pictures of the iOS app, not chrome the visitor operates.
- **`prefers-contrast: more`** — solid surfaces, hairlines from 0.09/0.16 alpha to 0.38/0.62,
  a 3px focus ring, and the two weakest text tones darkened (`ink.tertiary` to 6.0:1, which
  brings it above AA for body copy rather than labels only).

Because the Tailwind palette is literal hex — deliberately, so the `/alpha` modifiers used
across the site keep working — raising the custom properties does not reach the utilities,
and the utilities are restated. Those rules sit outside `@layer`, which beats Tailwind's
layered utilities without `!important`.

### Correction to the palette documentation

Two contrast figures in `tailwind.config.ts` were overstated and are corrected:
`ink.secondary` is **6.5:1**, not 7.2:1, and `ink.tertiary` is **3.4:1**, not 3.9:1. Both
still clear AA for their documented uses, but the comment is load-bearing. All six figures
have been recomputed from the WCAG 2.1 relative luminance formula.

### Not done, deliberately

- **No drag or swipe gestures.** Velocity handoff and momentum projection are the heart of
  Apple's fluidity, but nothing on this site is draggable, and making the route comparison
  swipeable is a feature decision rather than a refinement, so it is left for you to call.
- **No haptics.** iOS Safari does not implement the Vibration API, and this site's audience
  is iOS.
- **No motion library.** Motion/Framer Motion would add ~30kB for behaviour CSS `linear()`
  already provides. Revisit only if real gesture work lands.
- **No repo-wide reformat.** 60 files have pre-existing Prettier drift. Fixing it would bury
  this work in churn; it should be its own commit.

## Site architecture

Branch: `feature/site-architecture`. The home page had grown into the whole site. Measured
on the production build, it was **21.6 screens tall on a desktop and 27.9 on a phone**: a
visitor had to scroll past the detail of every feature, scenario, FAQ and policy to reach
the ask. The argument now stays on the home page and the detail lives on its own routes,
which brings the home page to **12.8 screens on desktop and 14.6 on a phone**.

### What it cost, and where each section went

Per-section scroll cost before the change, in screens of viewport height, and where the
section lives now. The after figure is the page total in the last row: a section that moved
costs the home page nothing.

| Section             | Desktop         | Phone           | Now                                       |
| ------------------- | --------------- | --------------- | ----------------------------------------- |
| hero                | 3.18            | 3.50            | stays on `/`                              |
| problem             | 1.31            | 1.62            | stays on `/`                              |
| how-it-works        | 4.32            | 3.48            | stays on `/`                              |
| safety-score        | 1.61            | 2.54            | moved to `/safety-score`                  |
| routes              | 1.39            | 2.18            | stays on `/`                              |
| features            | 1.66            | 3.39            | moved to `/features`                      |
| privacy             | 1.06            | 1.67            | moved to `/about`                         |
| scenarios           | 1.22            | 0.96            | moved to `/features`                      |
| mission             | 1.07            | 1.35            | moved to `/about`                         |
| waitlist            | 0.93            | 1.61            | stays on `/`                              |
| faq                 | 1.45            | 2.29            | moved to `/faq`                           |
| contact             | 0.71            | 1.15            | moved to `/about`                         |
| final CTA           | 1.13            | 1.05            | stays on `/`, and closes each detail page |
| **Home page total** | **21.6 → 12.8** | **27.9 → 14.6** |                                           |

The section rows are measured per section and do not add up to the page totals; the
difference is height that belongs to no listed section.

### Page map

| Route                | Carries                                                                                           | Lazy                   |
| -------------------- | ------------------------------------------------------------------------------------------------- | ---------------------- |
| `/`                  | Hero, problem, how it works, route choice, waitlist, final CTA                                    | No, in the main bundle |
| `/safety-score`      | The safety score (leads as the `h1`), final CTA                                                   | Yes                    |
| `/features`          | Features (leads as the `h1`), scenarios, final CTA                                                | Yes                    |
| `/about`             | Mission (leads as the `h1`), privacy, contact. No closing CTA: the contact form is already an ask | Yes                    |
| `/faq`               | The FAQ (leads as the `h1`), final CTA, `FAQPage` structured data                                 | Yes                    |
| `/privacy`, `/terms` | Legal pages                                                                                       | Yes                    |
| `*`                  | The 404                                                                                           | Yes                    |

`ROUTES` in `src/data/routes.ts` is the single list of public paths. The router, the
navigation, the footer and the sitemap are all tested against it.

### What changed

- **Route-based navigation replaces scroll-spy.** The header links to real pages and marks
  the current one with `aria-current`; the indicator sits under the active item on a
  sub-page and is hidden on `/`. `useActiveSection`, which tracked the section in view, is
  deleted.
- **Eyebrow indices renumber to a contiguous 01 to 04 in the DOM.** Moving sections away left
  the home page numbered 01, 02, 04, 09; it is renumbered. **That is not what a phone shows.**
  In the animated layout, `SafetyLayerSection` hides its `02` eyebrow below `lg` with its
  responsive layout, so the visible run there reads 01, 03, 04. The gap predates this work and
  was left alone on purpose: that CSS was tuned in an earlier motion pass. Under
  `prefers-reduced-motion` the static layout shows all four.
- **Stale hashes are forwarded.** `/#features`, `/#faq`, `/#contact` and the rest forward to
  the page that now holds the section, with `replace` so Back returns to where the visitor
  came from. Hashes for sections still on the home page are left alone.
- **Waitlist links resolve from every route.** A bare `#waitlist` looks for an anchor on the
  current page, and sub-pages have none. They are now `/#waitlist`.
- **The sitemap lists the four new pages** at priority 0.8, and a test asserts the sitemap
  and `ROUTES` agree in both directions. The three host configs already served any path as
  the SPA shell, so a hard refresh on a new route needs no host change.

### FAQ structured data moved, and what that costs

The `FAQPage` JSON-LD moved out of `index.html` and onto `/faq`, where it is injected when
the page mounts and removed when it unmounts. It could not stay: it described questions
from a page that no longer contains them.

**The trade-off, stated plainly:** a crawler that does not execute JavaScript no longer sees
this structured data. Google renders JavaScript and will read it; other consumers may not.

Doing this exposed an existing defect. The hand-written block in `index.html` was already
**stale** against the rendered page: it listed 8 questions where the page renders 9 (it
omitted "Will it cost anything?"), and two of its questions used different wording from the
page. The schema is now generated from `src/data/faq.ts`, the same data the page renders,
so the two cannot drift. That fixes a pre-existing SEO defect rather than only relocating
one.

### Link previews for the new pages

The same limit reaches further than the structured data. `index.html` carries the home page's
title, description, canonical link and `og:url`, and `useDocumentMeta` rewrites them only after
JavaScript runs. Link unfurlers such as Slack and iMessage do not run it, so a pasted link to
`/safety-score`, `/features`, `/about` or `/faq` previews the home page, and the canonical and
`og:url` say `/`. The sitemap now advertises those four pages at priority 0.8. Prerendering is
out of scope for this branch, so it is recorded as item 5 in [`before-launch.md`](before-launch.md)
with the options, for you to decide.

### Testing

Vitest and Testing Library were added at the start of this work. The project had no test
runner at all, and `npm run test` was a script CLAUDE.md referred to that did not exist; it
is now a real script and runs the suite once. At the time of writing that is 125 tests across
17 files, in jsdom with `IntersectionObserver`, `ResizeObserver`, `matchMedia`, `scrollTo`
and `scrollIntoView` stubbed in `src/test/setup.ts`. Tests render through
`renderWithRouter`, which mirrors the router flags the app ships with.

The suite covers:

- **Routing at app level:** every route in `ROUTES` renders its own page with exactly one `h1`
  (an id only that page carries, so a mis-registered route falling through to the 404 fails),
  an unknown path reaches the 404, and every stale hash forwards to a page that holds the
  section it names.
- **First visit to a lazy route:** the scroll reveals arm for content that arrives after the
  layout has mounted, and under `prefers-reduced-motion` every reveal element is marked visible
  rather than left hidden.
- **Data integrity:** the nav and footer point only at real routes or external URLs, nothing
  still links to a moved section, and the sitemap and `ROUTES` agree.
- **Each page:** one `h1`, no skipped heading levels, a document title, and the `FAQPage`
  schema being injected on mount, once, with one entry per question the page shows, and removed
  on unmount.
- **Navigation behaviour:** the header and the mobile menu mark the current route and nothing
  on `/`, and stale hashes forward, replace rather than push, and scroll on the page they land
  on. Hash scrolls jump rather than animate under `prefers-reduced-motion`.
- **Cross-links:** the four waitlist calls to action point at `/#waitlist` from both `/` and a
  sub-page, and the hero's secondary link correctly stays local.

It does not cover rendered layout, the GSAP motion, or form submission. Those are checked in
a real browser.

### Deviation from the spec

The design spec called for a `PageIntro` component to supply each page's `h1`. It was
deliberately not built. Every moved section already renders its own eyebrow, heading and
lede, so a page-title block above it would say nearly the same thing twice. Instead
`SectionHeading` gained an `as` prop, and the lead section on each route renders its
existing heading as that route's `h1`.

## Verified

The Apple-design pass was re-verified in Chromium at 390, 768 and 1440px against the
production build, with a scripted suite of 23 rendered assertions — computed timing
functions, the glass layer's blur/mask/height, the nav indicator being transform-driven,
both new media queries actually matching before their effects are trusted, console output
on every route, and horizontal overflow at each width. All 23 pass. Screenshots of the
hero, the engaged glass bar and the open mobile sheet were reviewed at each width.

Note on tooling: Playwright is still not a project dependency. It was installed outside the
repo for this verification, exactly as `scripts/generate-og-image.mjs` describes.

From the original build, checked in a real browser at 375, 390, 430, 768, 1440 and 1728px:

- No console errors or warnings on any route, in dev and in the production build.
- No horizontal overflow at any tested width.
- Exactly one `<h1>` per route, no heading-level skips, every field labelled, every
  button and link has an accessible name.
- Skip link is the first tab stop.
- Mobile menu opens, traps nothing, closes on Escape and returns focus.
- Waitlist rejects an empty and a malformed address, succeeds on a valid one, and
  discloses when a submission was simulated.
- Under `prefers-reduced-motion`, no reveal element is left hidden and the pinned
  sections render readable static alternatives.

## Decisions worth knowing

- **No Lenis.** Native scrolling plus ScrollTrigger is smoother on mobile Safari and does
  not interfere with anchor focus. Revisit only if the desktop feel is judged lacking.
- **CSS sticky rather than ScrollTrigger `pin`.** Fewer layout side effects and no
  pin-spacer maths.
- **Illustrative route figures are internally consistent.** The three routes share an
  origin and destination and their times and distances follow from measured path geometry
  at a constant pace. See the comment at the top of `src/data/city.ts`.
- **Playwright is not a dependency.** It is used on demand to regenerate static brand
  rasters, which are committed.

## Needs your input before production

This list has moved on. Feature status and link previews are settled; the legal facts, the
encryption claim, the host's environment variables and the primary domain are not. The current
list is [`before-launch.md`](before-launch.md).

## Theme playground

Branch: `theme-playground`, cut from `main` at `1e9a2c8`. Spec in
[`superpowers/specs/2026-10-11-theme-playground-design.md`](superpowers/specs/2026-10-11-theme-playground-design.md),
user guide in [`theme-playground.md`](theme-playground.md).

### The token bridge

The Tailwind theme no longer holds literal values. `src/theme/tokens.ts` holds them as data,
`tailwind.config.ts` maps every colour, radius, shadow, font, type size, spacing and duration
utility onto a CSS custom property, and a Tailwind plugin emits the defaults on `:root`. Colours
use `rgb(var(--…) / <alpha-value>)` with bare channel triplets, which is what keeps every
`/alpha` modifier working — the reason the palette had been literal hex.

Three production files changed beyond the config: `Button` reads `rounded-control`,
`SectionHeading` leaves its weight to the heading token, and the class-merge helper learns
the new radius names. The increased-contrast block now overrides variables instead of
restating utilities.

**Verification.** The production CSS was built before and after, every variable in the bridged
build resolved against its own `:root`, and the two compared rule by rule. Fifty-nine lines
differ, all equivalences: the minifier writes literal alpha colours as 8-digit hex where the
bridged build keeps `rgb()`, `calc(1.25rem * 1)` against `1.25rem`, whitespace, the deliberately
removed contrast restatements, and the heading rule gaining the body font-family. One
behavioural difference is recorded: Tailwind cannot template `--tw-shadow-colored` from a
variable shadow, so `shadow-<colour>` utilities would not recolour token shadows. None are used;
the site's arbitrary `shadow-[…]` values are unaffected.

**Not verified in a browser.** Playwright is not installed on this machine, so no screenshot
comparison was made. The CSS diff is the evidence that the rendered values are unchanged.

### The playground

`playground.html` is a second Vite entry at `src/playground/`. The dev server serves it at
`/playground.html`; `npm run build` ignores it, and Tailwind scans the playground sources
only when `vite.config.ts` says it is being served or built, so the production bundle and CSS
carry none of it (checked: no playground asset in `dist/`, no playground class in its CSS).
`npm run build:playground` writes a hostable copy to `dist-playground/`.

The shell drives one or two preview iframes over `postMessage`. Each frame applies the
`ThemeConfig` to `<html>` and renders either the component lab — fifteen compositions built
from the site's own primitives, every layout and style variant included — or the real `App`
on a memory router. Nine presets, a seven-tab control panel, drafts, favourites, duplicate,
rename, delete, reset, import, export (JSON, CSS, TypeScript) and compare mode with mirrored
scrolling.

A background security review during the work flagged that an imported preset's name could
close a generated comment and that imported token strings reach CSS verbatim. Both were fixed
under test: comment terminators are split, and the validator refuses values containing
`; { } < >` or comment markers.

### Testing

33 files, 226 tests, up from 17 files and 125 on `main`. A fresh-context review of the whole
branch found no critical issues; its two important findings (a single draft slot that could
discard another built-in's unsaved edits, and a one-click Reset on a saved custom preset) were
fixed under test: drafts are keyed per built-in and Reset asks first. New coverage: the token converter
and the baseline pin, the validator, exporters and runtime application, colour maths and
derived token sets, the preset builder, the nine presets (including a guard that no two share
every component choice), the store, the preview protocol, the panel, the lab, the shell, and
compare mode. `lint`, `typecheck`, `build` and `build:playground` pass.

### Limits, stated plainly

Live site mode is faithful to tokens but not to layout variants. Dark presets show literal
white utilities in Live site mode until those are replaced with semantic tokens during a port.
The brand mark and the score ring gradient never re-theme. Heading weight reaches production
headings only once their explicit weight utilities are removed. The reduced-motion toggle
emulates the preference for the lab's CSS; the GSAP stories read the OS setting.

## Adopting the chosen theme

Branch: `feature/apply-chosen-theme`, cut from `theme-playground` at `b2f750e`, because the
token bridge it builds on exists only there. Merging it brings the playground to `main` as
well. The playground is a development tool: `npm run build` still ships none of it.

The direction was chosen in the playground as an edited draft of "SafeWalkMaps Today" and
exported as JSON on 2026-10-17. Every token now matches that export. The one difference is
the font stack, which names the bundled family as its package registers it (see below).

### What changed

| Area      | Before                                      | Now                                                                   |
| --------- | ------------------------------------------- | --------------------------------------------------------------------- |
| Palette   | Logo navy `#062A5E`, neon green `#17F58B`   | Brighter navy `#244E8A`, calm green `#34C57F`, `#09479C` navy surface |
| Hairlines | `rgb(6 42 94 / 0.09)`                       | `rgb(31 92 178 / 0.17)`, stronger and bluer                           |
| Type      | Inter, headings 600                         | Instrument Sans, headings 700                                         |
| Depth     | Layered navy-tinted shadows                 | None; depth comes from hairlines and glass                            |
| Cards     | White, outlined, shadowed                   | Glass: `bg-surface/70`, blur, hairline (`cardSurface`)                |
| Features  | Bento grid                                  | Alternating rows, a glass card beside a visual panel                  |
| Icons     | Filled navy tiles                           | Bare outlines                                                         |
| Motion    | Standard: 150/240/420/700ms, reveal scale 1 | Expressive: 180/320/560/900ms, reveals travel 1.4x                    |

### Decisions worth knowing

- **The logo is pinned.** With the theme applied, the wordmark would have become Instrument
  Sans Bold in the new navy beside an unchanged shield. You chose to keep it as the logo: Inter
  ExtraBold, `#062A5E`, with its single-storey "a". Inter therefore stays bundled, for the
  wordmark only (one 48 kB file).
- **The font is named the way its package registers it.** The export said `'Instrument Sans'`.
  `@fontsource-variable/instrument-sans` registers `'Instrument Sans Variable'`, so the
  exported stack would have rendered in Inter. This is the same trap that once kept Inter from
  loading at all.
- **Contrast was restored on the navy surface.** `#09479C` is far lighter than the near-black
  it replaces. 40% white fell to 2.7:1, the amber flag chip to 3.4:1, and small green text to
  3.9:1. Text on that surface now uses 70 to 80% white and `green.300` or `green.200`, and the
  flag chip uses a lighter amber. The palette itself is untouched.
- **The other eight presets did not move.** The preset builder read "standard" motion and the
  Inter stack from `defaultTokens`, so changing the site would have changed every built-in.
  Those baselines are now fixed, and the eight presets serialise byte for byte as before.
- **Offline and SOS gained visuals.** The alternating layout needs one per feature. Both draw
  only what their copy already claims.
- **Hover lift is off.** The preset sets none, so the scenario cards no longer lift.
- **A pre-existing bug surfaced and was fixed.** The scenario rail's mobile edge fade also
  applied on desktop and erased the outer cards' borders.

### Verified

In Chromium (Playwright, installed outside the repo), against the production build:

- No console errors or warnings, and no horizontal overflow, on all eight routes at 375, 390,
  768, 1440 and 1728px.
- Instrument Sans renders the body and every heading, and Inter renders only the wordmark.
  Every content heading computes to 700. The 600s left are the label headings, on purpose.
- Under `prefers-reduced-motion`, no reveal element is left hidden on any route.
  `prefers-contrast: more` resolves the hairlines to the ink hue, and
  `prefers-reduced-transparency` removes the glass blur.
- The mobile menu opens, marks the current page and closes on Escape.
- The glass blur's cost was measured on a 390px profile with 4x CPU throttling: with the blur
  on and with it forced off, both `/` and `/features` showed no frames over 32ms across six
  runs each.
- `lint`, `typecheck`, `test` (231 tests in 33 files), `build` and `build:playground` pass,
  and the playground loads with no console output.

### Not done, or worth a look

- **WebKit was not checked.** The cached Playwright WebKit build does not match an installed
  Playwright version, so mobile Safari is unverified for this branch.
- **Illustration tints still use the old navy.** About 30 street and park strokes in the map
  illustrations are literal `rgb(6 42 94 / …)` at 4 to 22% alpha. The playground showed them
  the same way, and at those alphas the shift is barely visible. Moving them onto the navy
  token is a small follow-up.
- **Display paragraphs keep 600.** The hero's beat captions and a few large figures are not
  headings, so the 700 heading token does not reach them.
- **Your playground draft.** The Today draft saved in your browser now matches the built-in,
  except that it names the font `'Instrument Sans'`. Reset it to pick up the bundled stack.

## Refinement before replacing the live site

Branch: `website-refinement-claude`. 2026-12-17 to 2026-12-18. Twenty-two commits, none merged
or pushed.

### First, fixes that held whichever design was chosen

- A production build with no form key no longer tells visitors they joined the list. It shows an
  error with the contact address.
- Focus moves to the first invalid field, and to the confirmation after sending.
- Caption ink darkened from 3.5:1 to 5.2:1 (now 5.8:1 in the new palette). Faded text in the
  mockups is readable again.
- The route buttons in the phone are reachable to assistive technology.
- Privacy links no longer reload the page.
- Non-breaking dependency patches: 19 advisories down to 8.

### Then, the design decision

Three directions were prototyped outside this repo, each with options for the opening, colours,
type, navigation, buttons, feature cards and the way the score is explained. The choices made on
2026-12-18:

| Part                       | Chosen                                                         |
| -------------------------- | -------------------------------------------------------------- |
| Opening and scroll story   | After dark: the town turns from evening to night as you scroll |
| Colours                    | After dark: deep navy, signal green, a warm lamp colour        |
| Typeface                   | Red Hat Display and Red Hat Text                               |
| Navigation                 | A floating capsule that changes colour over dark sections      |
| Buttons                    | Solid pills with a press state                                 |
| Feature cards              | Drawings of the feature on a night map, above the words        |
| How the score is explained | A map with a key                                               |

Three answers came with them: the site presents SafeWalkMaps as a standalone product, with no
company named; every feature is described as under development in the beta; and each page gets
its own HTML file so shared links preview correctly.

### What was built

- **The opening** (`src/components/sections/hero/journey/`). "Navigation knows the fastest way."
  sits above the logo on a daylight map with no routes drawn. Scrolling draws two walks out from
  under the logo, turns the town to night, and swaps the headline for "It does not always know
  how the walk feels." in the same grid cell, so nothing shifts. The safer walk then carries on
  into the hero. Every value is a function of the scroll position alone, so it reverses and
  survives a hard flick. The earlier opening drew the routes the wrong way round (the safer one
  ran straight); this one agrees with the 21 and 24 minute figures.
- **The home page** went from 12.8 screens to 7.5 on a desktop and from 14.3 to 10.3 on a
  phone. The pinned safety-layer section, the problem section that repeated the headline and the
  final call to action were removed. In their place: a map with a key, a two-route comparison
  table, and four feature cards.
- **Navigation, buttons, footer and the phone menu** were redrawn. The menu unfolds from the
  capsule, its links are 52 px tall or more, and Escape returns focus to the button.
- **Sub-pages** were restyled to match, without numbered eyebrows or two-tone headings.
  `/safety-score` gained the map key with what each signal cannot tell you. `/features` says
  what is being built and tested, and SOS carries "Do not rely on this yet".
- **Legal pages** no longer name a company, and no longer show amber placeholder panels. The
  facts that are still missing are left out of the text and listed in `before-launch.md`.
- **GSAP was removed.** Nothing used it once the opening was rewritten; the home page ships
  about 45 kB less JavaScript (gzipped).
- **Per-page HTML.** `scripts/page-html.ts` writes each route its own file and a `404.html`.
  `vercel.json` no longer sends every unknown address to the home page.
- **The logo's "a"** now renders as drawn in the supplied artwork on every device: the wordmark
  uses a bundled subset of Inter, where before it depended on a font feature that some
  fallbacks lack.

### Verified

On the production build, in Chromium and WebKit (Playwright's builds, on Windows):

- All seven routes and the 404 at 320, 390, 820 and 1440 wide, and on a phone held sideways: no
  console errors, no sideways scrolling, one `h1` per page.
- axe: the only finding is the green in the wordmark, which WCAG exempts as a logo.
- Behaviour: the "Keep scrolling" cue, in-page links, a fast scroll back to the top, the phone
  menu and its focus handling, form validation and the missing-key error, old `#hash` links
  forwarding to their new pages, the back button, and rotating the phone mid-story.
- Reduced motion at phone and desktop sizes.
- Scrolling with the CPU slowed four times: median and 99th-percentile frame 16.7 ms, no long
  tasks, no layout shift.
- A local server applying the `vercel.json` rules: each page answers with its own title, and
  made-up addresses answer 404.

Not verified, and worth a look by a person: a real iPhone in Safari (the toolbar sliding away,
momentum scrolling, the notch in landscape), a real form submission with the production key,
and the hosting rules on an actual Vercel preview.

### Known limits

- Playwright's WebKit build on Windows draws variable fonts lighter than Safari does. Headings
  looked thin there; that is the test browser, not the site.
- Three files that this work did not touch still fail `prettier --check`: `Logo.tsx`,
  `SafetyScoreRing.tsx` and `web3forms.ts`.
- The theme playground still builds and its lab still works, but its component sketches
  predate this layout.

Launch blockers and other open decisions are in `docs/before-launch.md`.

## Phone navigation, after testing on a phone

Branch: `website-improvement`, from `main` at `d90e5c0`. 2026-12-20. Not merged or pushed.

On a real phone the header, its menu button and the menu felt slightly glitchy. The brief: fold
the phone header into one round button as the page scrolls, redesign the menu with icons, add
Home to both navigations, and reuse the Marvian Tech site's header logic rather than invent new
logic. The desktop header was to stay as it is, apart from Home.

### What changed

- **Home**, with a house icon, leads both navigations and goes to `/` from any page. All five
  items mark the page you are on in the same way (`aria-current="page"`). Pages the navigation
  does not list, such as `/privacy`, mark nothing.
- **The phone header folds.** `src/hooks/useHeaderScroll.ts` ports the scroll logic of Marvian
  Tech's `HeaderSurface`. The capsule folds after the page has moved 48 px and the reader has
  kept scrolling down for 32 px. It opens again after 16 px back up, or within 12 px of the top.
  Distances start again when the direction changes, so jitter never flips it. One addition: the
  position is clamped to the page, so Safari's bounce at the bottom does not read as scrolling
  back up. The surface's left edge slides to the button in 300 ms, while the logo and the
  waitlist pill fade, blur slightly and drift out.
- **The menu is a card** that opens out of the button. It starts clipped to the button's round
  end and opens with Marvian Tech's drawer curve: 400 ms to open, 240 ms to close. Each item has
  an icon, a label and a one-line hint. The icons are a house, a gauge, a route, an "i" and a
  speech bubble. The score gets a gauge rather than a shield, so it does not read as a safety
  promise. The waitlist button and "In beta in London and Sheffield" sit at the foot.
- **It closes** when an item is chosen, on a tap outside it, on Escape (focus goes back to the
  button), and when focus leaves it. Opening it moves focus to the first item without scrolling
  the page.
- **Its colour** follows the header's light or dark tone at the moment it opens, and holds while
  it is open, so it does not switch if the page moves beneath it.
- **A link to the page already showing** now goes back to its top, or to its `#section`. Before,
  nothing happened. Testing Home on the home page brought this up.

### Where it departs from Marvian Tech

- The fold moves the surface's left edge instead of clipping it, so the folded circle keeps its
  full outline and blur.
- At the top of a page this site's capsule has no surface, so a menu closed there fades out as
  it finishes folding, instead of leaving a bare circle behind.
- The colour hold described above. Marvian Tech's header has only one tone.
- The two-bar menu icon is this site's own.

### Removed

- The page no longer locks its scrolling while the menu is open, as on Marvian Tech: a tap
  outside closes the menu instead. `useLockBodyScroll` had no other user and was deleted.
- The full-screen overlay element behind the menu. A wide shadow on the card dims the page in
  the same way, without a fixed element that Safari can pick up as the colour of its toolbars.

### Verified

Lint, type-check, 321 tests and a production build pass. New tests cover Home, the current-page
marks, every fold case above (including the bounce, which fails without the clamp), the colour
hold, each way of closing, and the same-page link (which fails without the fix).

In Playwright's WebKit with iPhone profiles, and in Chromium, on Windows, against the dev server
and the production build:

- iPhone SE (320 px), 13 mini, 14, 17 Pro and 17 Pro Max, and an iPhone 14 held sideways: no
  sideways scrolling. The card is 294 to 296 px wide. Held sideways, it is capped at the screen
  height and scrolls.
- Frame-by-frame captures of folding, opening out, opening and closing (both folded and at the
  top), and following a link: no doubled surfaces, jumps or flashes.
- A stress run: random bursts of fast scrolling, jitter, quick changes of direction, eleven fast
  taps on the button, scrolling with the menu open, outside taps, Escape, and every menu item
  followed to its page (it arrives at the top, with the menu shut, the header open and the right
  item marked). No console errors.
- The desktop header at 768, 1024 and 1440 px is pixel-identical before and after the change to
  the shared header styles. Home fits at 768 px.
- Reduced motion: the fold, opening and closing happen at once, without blur or drift.
- Keyboard, in Chromium: Tab goes through the items in order, then leaves the card, which closes
  it. The focus ring shows in both tones. WebKit skips links on Tab by default, as Safari does.

Not verified, and worth checking on a real iPhone in Safari: the frosted blur behind the folded
button (Playwright's WebKit on Windows does not draw `backdrop-filter`, so the blur was only seen
in Chromium), momentum scrolling, and the toolbars sliding away while the header folds.

### Known issues

- Two tests in `src/App.test.tsx`, "arms the scroll reveals" and "marks every reveal element
  visible", sometimes timed out when the whole suite ran. Fixed in the pass below: they waited
  one second for source that can take longer to compile while the other tests are running.
- On a Windows checkout with `core.autocrlf=true`, `npm run format:check` flags almost every
  file, because the working copies have CRLF line endings. The stored files use LF. With
  `--end-of-line auto`, only `Logo.tsx`, `SafetyScoreRing.tsx` and `web3forms.ts` fail, as before.
- `feature/home-nav-and-light-safety-score`, an older branch that was never merged, adds its own
  Home item. This branch supersedes that part of it.

---

## The pages behind the home page

Branch: `website-improvement`. 2026-12-21. Not merged. GitHub has this branch up to the navigation work before it.

The brief: bring Safety score, Features, About and FAQ up to the standard of the home page,
phones first, with quick page changes and a character for each page inside one design.

### Shared

- **Page changes cross-fade** in 260 ms, from either navigation. `src/hooks/useShownLocation.ts`
  loads the next page before it swaps, so there is no blank frame, and the header holds still.
  Back and forward, reduced motion, and links within a page change at once. Browsers without view
  transitions fade the new page in.
- **Reveals gained parts.** Inside any revealed block a line can draw itself (`data-draw`), a bar
  can grow (`data-grow`) and a lamp can come on (`data-light`), in an order set by `--play`. It is
  still one observer and CSS transitions, with no animation library.
- **New shared pieces:** `IconTile` (the phone menu's icon tile), `JumpLinks` (the parts of a page
  as a row of icons), `DaySheet` (the white sheet over a night section, from the home page).
- **`ClosingSection`** ends in a small drawing of a walk to a lit door, and takes a `next` link, so
  each page leads on: score to features, features to questions, questions to score.

### Page by page

- **Safety score: how it is worked out.** The ring draws and gives its reasons. Two walks are shown
  stretch by stretch, so a good average cannot hide a bad street. The five signals sit beside a
  map that follows the reading. On phones the route picker leads, with the figures under it.
- **Features: a night with the app.** Links to each feature, drawings that play, a report to file
  in the page (nothing is sent, and it says so), and the five situations on one strip of sky from
  dusk to first light. The SOS warning is unchanged in wording and now has an icon.
- **About: where this is going.** The plan is a walk: lit streets for the beta, dotted lines through
  dark ones for what comes next. The privacy drawing shows a trail that closes up behind the
  walker. The contact form offers first words for a question, a bug or a city. They go in the
  message box in plain sight, never replace typed text, and are not accepted as a message alone.
- **FAQ: straight answers.** "Does a high Safety Score mean a route is safe?" is answered outright
  with a very large "No,". The rest are in three groups. Questions open one by one, so opening one
  never moves another. `/faq#cost` opens that question. Answers keep their wording; the structured
  data follows the new order.

### Fixed on the way

- "See how it works" on the home page landed with a dark header over the white sheet.
- The phone mockup's lower corners showed square in Chromium inside a rounded sheet.
- The two tests that sometimes timed out, described under Known issues above.

### Verified

Lint, type-check, 346 tests, and the production and playground builds. On the production build:

- All five pages at 320, 390, 820 and 1440 px in Chromium, and 390 and 820 px in Playwright's
  WebKit: no sideways scrolling, no content left hidden, no console errors. The four pages were
  also looked at by eye at these widths and at 1024 px.
- Page changes through both navigations: the new page is in place 40 to 75 ms after the press in
  Chromium and 60 to 120 ms in WebKit, and the fade is over within 0.6 s.
- Scrolling each page at phone size with the processor slowed four times: median frame 16.7 ms, no
  long tasks. The worst frame on the four pages was 39 ms.
- Reduced motion: everything is shown at once and nothing keeps moving.
- Keyboard: every stop is on screen with a visible focus ring.
- axe at 390 and 1440 px: one finding, the contrast of the green in the logo's wordmark, which is
  the brand's own and was there before.

Not verified: a real iPhone. See section 6 of `before-launch.md`.

### Worth knowing

- Phone page lengths, in screens: Safety score 8.9 (was 7.8), Features 7.6 (was 6.8), About 5.4,
  FAQ 4.8.
- The route buttons inside the phone mockup are small, as they were. On phones the same choice is
  offered by full-size tabs beside it.

---

## One call to action, and five app concepts

Branch: `website-improvement`. 2026-12-21. Not merged, and not on GitHub yet.

- **The hero has one button**, the waitlist. "See how it works" is gone from it. The button fills
  the column on a phone and is a broad pill from 640 px up. On a phone the mockup now starts 64 px
  higher. The section it linked to is still there, and the footer still links to it.
- **Five working concepts** for the app's main screen, at `/concepts.html` in development. They are
  described in `docs/app-concepts.md`. Both were deleted once one was chosen; they are in the
  history before the commit that removed them.
- `src/concepts/` holds all of it: `town/` (the map and the three walks), `ios/` (the phone, glass,
  sheet and glyphs, in iOS points), `screens/` (one file per concept) and `showcase/` (the page).

### Verified

Lint, type-check, 378 tests, and the production and playground builds. The production build
contains none of the concepts.

- The hero at 320, 390, 820, 1024 and 1440 px in Chromium.
- The showcase at 320, 390, 820, 1024, 1200 and 1920 px in Chromium: no sideways scrolling, no console errors.
- Dragging the sheet, the slider and the stretch ribbon with a pointer, in Chromium and in
  Playwright's WebKit; the same controls from the keyboard, in tests.
- Reduced motion: nothing slides or fades.
- On a processor slowed four times, scrolling past a concept holds 16.7 ms a frame.

Not verified: a real iPhone. Playwright's WebKit on Windows draws neither the glass blur nor
variable font weights, so both were only seen in Chromium.

---

## The chosen app screen

Branch: `website-improvement`. 2026-12-21. Not merged, and not on GitHub yet.

The choice was Homeward's screen over Skyline's 3D city, and "Safest" as the route's name
everywhere.

- **The new screen** is in the hero and in "You pick the route" on the Safety score page.
- **The city is drawn ahead of time.** `npm run draw:town` writes two pictures (89 and 152 kB) and
  `src/data/townMap.ts`, which says where the walks cross them. `src/town/draw.test.ts` fails when
  the walks and the file part ways.
- **"Safest"** names the highest-scoring route in the opening, the comparison, the score page, the
  FAQ and the phone. The headline and tagline still say "the safer route", which compares and is
  not the route's name. The README has the rule.
- **Moved:** the phone kit is in `src/components/product/ios/`, the town's rules are in `src/town/`,
  and what the app says about each walk is in `src/data/walks.ts`. The old route picker went to
  `src/playground/lab/`, the only page that still shows it.
- **Inter** is now a dependency: one 48 kB file that stands in for SF Pro. Apple's own devices have
  SF Pro and do not download it.

### Verified

Lint, type-check, 389 tests, and the production and playground builds.

- The home and Safety score pages at 320, 390, 820, 1024 and 1440 px and at 844×390, in Chromium
  and in Playwright's WebKit, on the production build: the phone fits its column, nothing scrolls
  sideways, and the page's own code logs no errors.
- Choosing a route by touch, dragging the sheet, and dragging along the ribbon, in both.
- Reduced motion: nothing slides or fades.
- On a processor slowed four times at 390×844, against the build from before the change: largest
  content at 1.2 to 1.4 s (was 1.1 to 1.3 s), median frame 16.7 ms while scrolling to the phone (the
  same), and 409 kB loaded instead of 201 kB, nearly all of it the picture and Inter.

Not verified: a real iPhone.

## The walking screen, and lit roads that show

Branch: `website-improvement`. 2026-12-22. Not merged, and not on GitHub yet.

- **The Safest route now visibly runs on lit roads.** It always did in the data, but from the
  leaning camera the houses in front hid those roads, so the route seemed to cross dark blocks.
  Buildings are drawn at 55% of their height. The route screen's pictures grew to 96 and 163 kB.
- **The walking screen** replaces the old navigation phone on the Features page, with the same
  content in the new look: the next turn, the note about the street ahead, time left, the score,
  Share walk and SOS. It stands 120 m short of the Safest walk's first turn, over a second picture
  drawn from a closer camera (62 and 100 kB). Its figures follow from the walk: 1.0 km of 2.0 left
  is 12 minutes, so the clock says 23:53 and arrival stays 00:05.
- **The Features panel** now cuts the phone off just below its bottom bar. Before, it hid the lower
  third, so the score, Share walk and SOS never showed.
- **Moved:** the old navigation phone, its frame and its map went to `src/playground/lab/`.
- **Removed:** what only the five concepts used, including the day colours. The phones came out
  pixel for pixel the same.

### Verified

Lint, type-check, 375 tests, and the production and playground builds.

- The Features page at 320, 390, 820, 1024 and 1440 px in Chromium: the phone and its bottom bar
  fit, nothing scrolls sideways, the right picture loads for the screen density, no errors.
- The same at 390 px in Playwright's WebKit, with reduced motion: the pulse stops. This WebKit
  build on Windows draws every variable font on the site at one weight, the page headings too, so
  it cannot show whether the weights are right.
- The hero and Safety score phones after the buildings came down, at 1280 px, with each route
  chosen and the sheet up.

Not verified: a real iPhone, and the Features page's loading time on a slow phone.
