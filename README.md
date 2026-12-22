# SafeWalkMaps — website

The marketing site for [SafeWalkMaps](https://safewalkmaps.com), a safety-aware walking
navigation app coming to iOS.

Built with React, Vite, TypeScript and Tailwind CSS. It is a static site: no server, no
database and no animation library. The build writes one HTML file per page, so it deploys to
any CDN host.

---

## Quick start

```bash
npm install
cp .env.example .env    # optional: forms fall back to development mode without it
npm run dev             # http://localhost:5173
```

### Scripts

| Script                       | What it does                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`                | Vite dev server with hot reload                                                     |
| `npm run build`              | Type-check, then build to `dist/`                                                   |
| `npm run preview`            | Serve the production build locally                                                  |
| `npm run lint`               | ESLint over the whole project                                                       |
| `npm run typecheck`          | TypeScript, no emit                                                                 |
| `npm run format`             | Prettier over source                                                                |
| `npm run og`                 | Regenerate the favicon set and social preview (see below)                           |
| `npm run draw:town`          | Redraw the city on the app's map (see [below](#regenerating-the-city-on-the-phone)) |
| `npm run build:playground`   | Build the theme playground to `dist-playground/` (never part of `build`)            |
| `npm run preview:playground` | Serve that playground build locally                                                 |

The theme playground is served in dev at `/playground.html`; see
[`docs/theme-playground.md`](docs/theme-playground.md).

---

## Environment variables

The site builds and renders without any of these, but the forms only work in production once the access key is set. Copy
`.env.example` to `.env` and fill in what you need.

| Variable                    | Purpose                                                                                         | Without it                                                                                                                                   |
| --------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_WEB3FORMS_ACCESS_KEY` | Delivers waitlist and contact submissions to your inbox via [Web3Forms](https://web3forms.com). | The dev server simulates submissions and says so. **A production build shows an error with the contact address**, so set this before launch. |
| `VITE_SITE_URL`             | The site's address, written into every page's HTML, the sitemap and `robots.txt` at build time. | Falls back to `https://safewalkmaps.com`.                                                                                                    |
| `VITE_CONTACT_EMAIL`        | Public contact address and `mailto:` fallback if a submission fails.                            | Falls back to `safewalkmaps@gmail.com`.                                                                                                      |

The Web3Forms access key is a public, submission-only credential — it is safe in a client
bundle and cannot read anything back. It is read from the environment so it can be rotated per
deployment rather than committed.

**On your host**, set these in the project's environment variable settings. Vite inlines
`VITE_*` variables at build time, so a change requires a redeploy, not just a restart.

---

## Deployment

`npm run build` writes a static `dist/` directory with one HTML file per page:
`index.html`, `features/index.html`, `faq/index.html` and so on, plus `404.html`. Each file
carries its own title, description, canonical link and share-preview tags, because apps that
preview a pasted link never run the site's JavaScript. `scripts/page-html.ts` does this from
`src/data/pageMeta.ts`; after loading, the site behaves as a single-page app.

A host therefore has two jobs: serve `/features` from `features/index.html`, and answer
unknown addresses with `404.html` and a 404 status. No catch-all rewrite to `index.html` is
wanted: it would turn every mistyped address into a page that says "200 OK".

| Host                | Configuration              | Notes                                                                                        |
| ------------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
| **Vercel**          | `vercel.json` (committed)  | Build `npm run build`, output `dist`. Page rewrites, cache and security headers are set.     |
| **Netlify**         | `netlify.toml` (committed) | Build command, publish directory and headers are set. Netlify serves `404.html` on its own.  |
| **Any static host** | —                          | Serve `dist/`. Most hosts resolve a folder's `index.html` and use `404.html` without set-up. |

The Vercel rules were checked against a local server that applies them, not on Vercel itself.
Open a preview deployment and try `/features`, `/features/` and a made-up address before
pointing the domain at it.

After deploying, set the environment variables above and redeploy once so the forms go live.

---

## Project structure

```
src/
  components/
    animations/     the number that counts up
    brand/          logo marks traced from the supplied asset
    illustrations/  the city map, the map key, route lines, feature drawings, score ring
    layout/         page shell, sections, footer, legal page template
    navigation/     header and phone menu
    product/        the app screens and their map; `ios/` is the phone, sheet and glyphs
    sections/       one file per page section; `hero/journey/` is the opening
    ui/             buttons, chips, accordion, fields, segmented tabs, the dark card
  data/             all site copy, page titles and the illustrative route geometry
  hooks/            scroll reveals, navigation colour, page metadata, reduced motion
  lib/              config, small DOM helpers
  pages/            one file per route, and the 404
  playground/       the theme playground (never part of the site build)
  services/         waitlist and contact transport
  styles/           global CSS
  theme/            design tokens, as data
  town/             the rules the city on the phone is drawn from (never loaded by the site)
scripts/            per-page HTML at build time; one-off brand asset generation
public/             icons, social preview, robots, sitemap, manifest
```

### Where the content lives

All copy is in `src/data/`, separate from the components that render it:

- `city.ts` — the three illustrative routes, and the flat street map in the illustrations
- `walks.ts`, `walkProfiles.ts` — the same three walks as the app shows them, stretch by stretch
- `townMap.ts` — where those walks cross the pictures of the city; generated, not edited
- `walking.ts` — how far along the Safest walk the walking screen is, and the time it shows
- `signals.ts` — the five things a score reads, their weights, and what each cannot tell you
- `features.ts`, `faq.ts`, `legal.ts`, `navigation.ts` — section copy
- `pageMeta.ts` — every page's title and description, read by the page and by the build
- `routes.ts` — the list of public paths that the router, links and sitemap must agree on

---

## Design system

The tokens live as data in `src/theme/tokens.ts`. They are the "After dark" direction chosen
on 2026-12-18: a deep navy (`#071C3B` as the navy surface, `#08203F` for text), a signal green
(`#18B56C` at 500), a warm lamp colour used only where the map shows light, and Red Hat
Display for headings over Red Hat Text for reading. Pages are white; the opening, the closing
cards and the footer are night. `tailwind.config.ts` maps every utility onto a CSS custom
property and emits the values on `:root`, so utilities and inline SVG read the same numbers.
To try a different look, use the theme playground
([`docs/theme-playground.md`](docs/theme-playground.md)).

The logo does not follow the theme. The shield (`ShieldMark`) and the wordmark (`Logo`, set in
a small subset of Inter ExtraBold bundled for these letters only) keep the supplied artwork's own colours: the shield gradient
(`#062E6F → #05295F → #031B3D`) and the route gradient (`#6AF5A4 → #43E68D → #17F58B`).

Contrast is checked and noted at the top of `tailwind.config.ts`. In short: `green.500` is a
graphics colour on white (2.7:1). Use `green.800` for green text on white (5.6:1) and
`green.400` for green text on navy (9.6:1). The blue of the fastest route (`navy.400`) is for
lines only, never text.

---

## Motion

There is no animation library. Three small things do all of it:

1. **The opening** (`src/components/sections/hero/journey/`). Two walks leave the logo and are
   drawn as you scroll, while the town turns from evening to night and the headline changes.
   `timeline.ts` says what is on screen at each scroll position, as a pure function of that
   position and nothing else. That is why the story runs backwards correctly and why a hard
   flick lands on the right frame. `scene.ts` writes the result straight to the DOM, so
   scrolling re-renders nothing in React. `geometry.ts` and `town.ts` lay the streets out for
   the screen in front of them, so a phone gets its own composition, not a scaled desktop one.
2. **Scroll reveals.** A single `IntersectionObserver` (`useScrollReveal`) toggles
   `data-visible` on every `[data-reveal]` element. Nothing is hidden until JavaScript marks
   the document `motion-ready`, so the page is fully readable if JavaScript fails or is slow.
3. **CSS transitions** for everything that answers a tap, hover or focus.

**Reduced motion.** The opening becomes one still picture, already at night, with both lines
of the headline readable and no pinned scrolling. Reveals are forced visible and looping
decorations stop.

Rules worth keeping if you extend this:

- **Never put an SVG filter on a path that animates.** Street-lamp glows are gradients, and
  the route's casing is a second stroke, because a filter would re-run on every frame.
- **Hover does not exist on touch.** Every control has an `:active` state and
  `touch-action: manipulation`, or a tap gives no acknowledgement at all.
- **Size the opening in `svh`.** A phone's toolbar slides away mid-scroll; `vh` would make the
  stage jump when it does. The town is painted taller than the stage to fill the extra screen.

Measured on the production build in headless Chromium with the CPU slowed four times,
scrolling the whole home page: median and 99th-percentile frame 16.7 ms at 390×844 and at
1440×900, no long tasks, no layout shift. The home page is 10.3 screens long on a phone and
7.5 on a desktop. The JavaScript for the home page is about 93 kB gzipped.
The pictures of the city on the phones are loaded lazily, at one of two sizes by screen density:
96 or 163 kB for the route screen, and 62 or 100 kB for the walking screen on the Features page.

---

## Regenerating brand assets

`public/og-image.png`, `favicon.ico`, `apple-touch-icon.png` and the PWA icons are generated
from `public/icon.svg` (the full mark), `public/favicon.svg` (the simplified tab and
search-result icon, which `favicon.ico` is drawn from) and `scripts/og-template.html`. The
outputs are committed, so this only
needs running when the brand or the social-preview layout changes.

Playwright is used purely as a renderer and is deliberately **not** a project dependency:

```bash
npm i -D playwright && npx playwright install chromium
cp public/icon.svg scripts/icon.svg
npm run og
rm scripts/icon.svg
```

## Regenerating the city on the phone

The night city in the app mockups is worked out from rules in `src/town/` and saved as pictures,
because doing it in the browser took about a second on a phone. There are two, each from its own
camera in `src/town/draw.tsx`: the whole journey for the route screen, and the street ahead for the
walking screen. After changing the town, a walk or a camera, run `npm run draw:town` with
Playwright installed as above, and commit what it writes to `src/assets/town/` and
`src/data/townMap.ts`. `src/town/draw.test.ts` fails until you do.

---

## Responsible messaging

This is a personal-safety product, so the copy has rules. They are not stylistic.

- A Safety Score is **relative guidance from available data**, never a guarantee.
- Never imply a route is "safe", that a high score prevents harm, or that a lower-scoring
  street is inherently dangerous.
- The three routes are called **Fastest, Balanced and Safest**. "Safest" is the name of the one that
  scores highest of the three. Everywhere else, compare: a route is safer than another, or scores
  higher, and never "safe".
- SafeWalkMaps is **not** an emergency service and does not replace one.
- Demo figures carry the `ILLUSTRATIVE_NOTE` disclaimer wherever they appear.
- Every feature is described as being built and tested in the beta, and SOS carries a plain
  warning not to rely on it yet.
- No invented testimonials, user counts, waitlist numbers, press logos, certifications or
  security claims. The privacy page says plainly that no security certification is held.

The illustrative route numbers are internally consistent rather than decorative: the three
routes share an origin and destination, and their times and distances follow from the measured
path geometry at a constant walking pace. See the comment at the top of `src/data/city.ts`.

---

## Before going live

**See [`docs/before-launch.md`](docs/before-launch.md)** for what is still open and how to
close each item.

The short version: the forms need `VITE_WEB3FORMS_ACCESS_KEY` on the host, the domain needs one
primary address, the new hosting rules want a look on a preview deployment, and the privacy
policy and terms leave out the facts nobody has supplied yet (who operates the service, the
governing law, the processors used). Nothing on the site is invented to fill those gaps.
