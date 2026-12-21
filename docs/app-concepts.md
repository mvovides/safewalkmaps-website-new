# App concepts: five directions for the main screen

Working mockups of the SafeWalkMaps iOS app's main screen, made to choose a direction from. The
landing page still shows its old mockup, and will until one of these is picked.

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

## Decisions to make

1. **Which concept.** A mix is fine: "5, with the slider from 4".
2. **"Safest" or "Safer".** The brief says Safest, so the mockups do. The rest of the site says
   Safer, and the README asks that no route be called safe. "Safest" can be read as "safe". One
   word should win; it is set in `walkNames` in `src/concepts/town/walks.ts`. Recommended: Safer.
3. **Whose map the app uses.** Every control here has a native SwiftUI equivalent, but MapKit does
   not let an app recolour Apple's map. With MapKit the app gets Apple's own light and dark maps, with
   our routes and lit streets drawn over them. The navy map needs a map SDK that takes a custom
   style, such as MapLibre or Mapbox. Choose this before the look of the map becomes a promise.

## Putting the chosen one on the landing page

- Work the town out at build time. Doing it in the browser takes about a second on a phone-speed
  processor, which is fine for a review page and not for the landing page.
- Replace `PhoneFrame` and `RoutePickerScreen` in the hero, then look at the other places that use
  them (`FeatureSection`, `RouteChoiceSection`), so that the site shows one app.
- Decide on Inter. It stands in for SF Pro on devices that do not have it and adds 48 kB there.
  Red Hat Text, which the site already loads, is the alternative.
- Remove the concepts that were not chosen.
