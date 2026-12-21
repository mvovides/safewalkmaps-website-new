# App concepts: five directions for the main screen

Working mockups of the SafeWalkMaps iOS app's main screen, made to choose a direction from.

**Chosen on 2026-12-21: 5, Homeward, over the 3D city of 4, Skyline, with the third route called
"Safest".** That screen is `src/components/product/RouteScreen.tsx`. The hero and the "You pick the
route" section of the Safety score page both show it. The concepts are kept here as they were
compared.

## Open them

```bash
npm run dev
```

Then go to <http://localhost:5173/concepts.html>. To see them on a real phone, run
`npm run dev -- --host` and open the network address it prints, followed by `/concepts.html`.

`npm run build` leaves them out of the site. `npm run build:playground` writes them, with the
theme playground, to `dist-playground/`, which can be hosted on its own for review.

- **Compare** shows all five, with a table of how they differ.
- **One at a time** shows one at the size of a phone, with what to try and what it trades away.
- **On the page** shows it in a copy of the landing page's hero, on a desktop and a phone.

A route chosen on one phone is chosen on all of them. Light and Dark put every phone in the same
appearance, so the designs can be compared without their colours. The address keeps what is
showing, so it can be bookmarked or sent.

## The five

|                           | Idea                                                        | Choosing a route              | Map on opening       |
| ------------------------- | ----------------------------------------------------------- | ----------------------------- | -------------------- |
| 1. Quiet                  | One answer, one button, close to Apple Maps                 | Tap a label on the map        | About three quarters |
| 2. Lamplight              | The score leads, stretch by stretch                         | Three tabs, labelled by score | About half           |
| 3. Side by side           | Three routes in a table, in a sheet with three heights      | Tap a column                  | About half           |
| 4. Skyline                | A tilted city at night, no sheet                            | One slider                    | All of it            |
| 5. Homeward (recommended) | Three routes in view, lit streets, the lowest stretch named | Tap a column                  | About two thirds     |

## What is true in them, and what is not

- Times, distances, scores and reasons are the site's own illustrative figures (`src/data/city.ts`).
  The routes are drawn to scale with them, and a test checks it.
- The town is made up. No map provider's data, tiles or screenshots are used.
- The words under Lighting, People, Incidents and Reports in Lamplight, and the balanced route's
  stretch scores, were written for these mockups, in line with the site's figures.
- Search, layers, location and Start are drawn but do nothing. Choosing a route, dragging a sheet,
  the slider and the stretch ribbon all work.
- The glyphs are drawn for this project and named after the SF Symbols they stand for, because
  Apple licenses SF Symbols for its own platforms and not for web pages.

## What was built from the choice

- **From Homeward:** the search field with the arrival time, the three routes side by side, the
  ribbon that names the lowest stretch, and the sheet that pulls up to say why a route scores what
  it scores.
- **From Skyline:** the leaning night city, the camera angle, the marker standing at home, and the
  2D button.
- **New in it:** street lamps and their light on the buildings; all three routes in their own
  colours; and a camera that goes to the stretch in hand when the sheet is up.
- **Always dark.** The example walk is at 23:41, and one look means one picture to load.

The city is a picture, drawn ahead of time by `npm run draw:town` from the rules in `src/town/`. The
routes and markers are drawn over it, so they stay sharp and can change.

## Still open

1. **Whose map the app uses.** The controls have native SwiftUI equivalents, but MapKit does not let
   an app recolour Apple's map. With MapKit the app gets Apple's own dark 3D map, with our routes
   and lit streets drawn over it. The navy city in this mockup needs a map SDK that takes a custom
   style, such as MapLibre or Mapbox. Decide before launch, because the hero now shows the navy one.
2. **The turn-by-turn screen** on the Features page still has the earlier flat map and phone.
3. **Removing the concepts.** Nothing in the site depends on `src/concepts/` or `concepts.html`.
