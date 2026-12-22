# Before launch — open items

What stands between the branch `website-refinement-claude` and replacing safewalkmaps.com.
Last revised 2026-12-18, after the "After dark" rebuild.

Two earlier items are closed and no longer listed: every feature is now described as being
built and tested in the beta, and every page has its own HTML file, so a pasted link to
`/features` previews as the features page.

---

## 1. Environment variables on the host — blocks launch

The site builds and renders with no environment variables, but **the forms do not send in
production without the access key**. Without it, both forms show an error that points visitors
at the contact address. Only the dev server simulates a submission.

```bash
VITE_WEB3FORMS_ACCESS_KEY=   # waitlist + contact delivery
VITE_SITE_URL=https://safewalkmaps.com
VITE_CONTACT_EMAIL=safewalkmaps@gmail.com
```

The existing deployment already uses `VITE_WEB3FORMS_ACCESS_KEY`, so the same key carries over.
Vite reads these at build time, so a change needs a redeploy.

---

## 2. Check the hosting rules on a Vercel preview — blocks launch

`vercel.json` changed. It used to send every unknown address to the home page. Now it maps the
six sub-pages to their own files and lets everything else fall through to `404.html`.

This was tested on a local server that applies the same rules, not on Vercel. Before pointing
the domain at the new build, open a preview deployment and confirm:

1. `/`, `/safety-score`, `/features`, `/about`, `/faq`, `/privacy` and `/terms` each load on a
   hard refresh, with and without a trailing slash.
2. A made-up address such as `/nope` shows the 404 page and answers with status 404.
3. View-source on `/features` shows the features page's own `<title>`.
4. A real waitlist submission lands in the inbox.
5. Pasting the home page and `/features` into Slack or iMessage shows each page's own title,
   and the new night-map image.

---

## 3. Which address is the main one: safewalkmaps.com or www.safewalkmaps.com

Every canonical link, share tag, the sitemap and `robots.txt` name `https://safewalkmaps.com`.
The live Vercel project redirected that address to `https://www.safewalkmaps.com` when checked
on 2026-12-17, so each canonical would point at a URL that redirects away from itself.

**Recommendation:** make `safewalkmaps.com` the primary domain in Vercel and redirect `www` to
it. No code changes.

**The alternative:** keep `www` and set `VITE_SITE_URL=https://www.safewalkmaps.com`. The build
then writes that address into every page, the sitemap and `robots.txt`.

---

## 4. Legal facts the pages leave out

The privacy policy and terms no longer name a company, at your request, and no longer show
amber placeholder panels. Where a fact has not been supplied, the text leaves it out instead
of guessing. That keeps the pages honest, but it leaves them incomplete:

| Missing                                                   | Where it would go                                                | Why it matters                                                                                                                 |
| --------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Who operates SafeWalkMaps, and a postal address           | Privacy "Legal basis and your rights", Terms "About these terms" | UK GDPR expects a privacy notice to say who is responsible for the data and how to reach them. An email address alone is thin. |
| Whether a Data Protection Officer is appointed            | Privacy "Legal basis and your rights"                            | Only needed if one is.                                                                                                         |
| The list of processors, and which work outside the UK/EEA | Privacy "Who else sees it"                                       | The page currently offers the list by email. Naming them is better.                                                            |
| How long crash and diagnostic data is kept                | Privacy "How long we keep it"                                    | The page says no fixed period has been set.                                                                                    |
| Liability cap, governing law and jurisdiction             | Terms "Liability"                                                | The terms state only what the law does not allow to be limited.                                                                |

Whether this blocks launch is your call. A waitlist page for a beta can reasonably go live with
these pages as they are; taking sign-ups for the app itself should wait for the operator's
name and the governing law. Have the liability and jurisdiction clauses drafted by a qualified
adviser, not adapted from a template.

**To close it:** add the text to `src/data/legal.ts` and update `PRIVACY_UPDATED` and
`TERMS_UPDATED` at the top of that file.

---

## 5. The encryption claim — still left out

safewalkmaps.com currently states **"End-to-end encryption for sensitive data"** and
**"Encrypted data storage"**. This site does not repeat either, because nobody has confirmed
them. The privacy page says something narrower: traffic is sent over HTTPS, production access
is restricted, and no security certification is held.

If the claim is accurate, say so and it goes back in; it is a strong trust signal. If it is an
intention, it stays off. For a personal-safety product, a security claim that cannot be backed
up is the most damaging thing to be caught on.

**Where:** `src/data/legal.ts` (Privacy "Security") and
`src/components/sections/PrivacySection.tsx`.

---

## 6. Look at it on a real iPhone

Everything was checked in Chromium and in Playwright's WebKit build at phone sizes, upright and
sideways. That is close to Safari but not the same thing. Ten minutes on a real phone should
cover what a test browser cannot: the toolbar sliding away during the opening, momentum
scrolling back to the top, the notch in landscape, and the keyboard covering the waitlist form.

---

## 7. Which map the iOS app will use — undecided

The phones on the site show a navy city with lit streets, seen at an angle. Every control on
those screens has a native SwiftUI equivalent, but MapKit does not let an app recolour Apple's
map: with it the app gets Apple's own dark 3D map, with routes and lit streets drawn over it. The
navy city needs a map SDK that takes a custom style, such as MapLibre or Mapbox.

The site keeps the navy city until this is decided. If the app goes with Apple's map, the
pictures in `src/assets/town/` should be redrawn to look like it (see "Regenerating the city on
the phone" in the README), so the site does not promise a map the app will not have.

---

## Not blocking, but worth knowing

- **Eight npm advisories are left**, all needing a major upgrade. `react-router` 6 is the only
  one that ships to visitors. Its advisories concern links built from untrusted input and server
  rendering, and this site has neither. The others are in `vite`, `esbuild` and `vitest`, which
  run only on a developer's machine.
- **Illustrative data is labelled.** The demo routes carry a visible note wherever their figures
  appear. Their times and distances follow from the measured path geometry at a constant pace,
  so the numbers hold up if anyone checks them.
- **No invented social proof.** The current site's testimonials and its "Be one of the first
  500" counter were left out. Real testimonials, with permission, can be added.
- **Beta cities are set in one place**, `src/lib/config.ts`, as London and Sheffield.
- **The Netlify configuration is kept in step** with the Vercel one but has never been deployed.
