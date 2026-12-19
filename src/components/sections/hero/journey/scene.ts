import { lengthOf, planJourney, roundedPath, type JourneyPlan } from './geometry';
import { clockText, frameAt, smoothstep } from './timeline';
import { planTown, TOWN_OVERHANG } from './town';

const SVG = 'http://www.w3.org/2000/svg';
const CORNER_RADIUS = 14;
const LAMPS_ON_THE_WAY = 15;

/** Below this many pixels of catching up to do, the scene is considered settled. */
const SETTLED = 0.3;

type Rgb = readonly [number, number, number];
/** The colours that change between day and night, as [day, night]. */
const COLOURS: Record<string, readonly [Rgb, Rgb]> = {
  '--route': [
    [24, 181, 108],
    [53, 221, 147],
  ],
  '--alt': [
    [94, 134, 194],
    [113, 153, 212],
  ],
  '--casing': [
    [255, 255, 255],
    [7, 28, 59],
  ],
};

const mix = ([from, to]: readonly [Rgb, Rgb], amount: number) =>
  `rgb(${from.map((value, i) => Math.round(value + ((to[i] ?? value) - value) * amount)).join(' ')})`;

type Walk = { line: SVGPathElement; casing: SVGPathElement; walker: SVGElement; length: number };
type Lamp = { node: SVGElement; at: number };

export type SceneOptions = {
  /** The pinned section, holding every element the scene draws into. */
  journey: HTMLElement;
  /** The hero below it, which the safer walk leads into. */
  hero: HTMLElement;
  reducedMotion: boolean;
};

/**
 * Draws the opening and keeps it in step with the scroll position.
 *
 * React renders the elements once; from then on this writes to them directly,
 * so scrolling never re-renders anything. Call the returned function to stop.
 */
export function startScene({ journey, hero, reducedMotion }: SceneOptions): () => void {
  const find = <T extends Element = HTMLElement>(name: string): T => {
    const node = journey.querySelector<T>(`[data-scene="${name}"]`);
    if (!node) throw new Error(`The opening has no element named "${name}".`);
    return node;
  };
  const stage = find('stage');
  const routes = find<SVGSVGElement>('routes');
  const nightLayer = find('night');
  const lampLayer = find<SVGGElement>('lamps');
  const fork = find<SVGElement>('fork');
  const stop = find<SVGElement>('stop');
  const outline = find<SVGElement>('outline');
  const lineOne = find('line-one');
  const lineTwo = find('line-two');
  const cue = find('cue');
  const clock = find('clock');
  const tags = {
    fastest: find('tag-fastest'),
    safer: find('tag-safer'),
    dark: find('tag-dark'),
    lit: find('tag-lit'),
  };
  const phone = hero.querySelector<HTMLElement>('[data-hero="phone"]');
  const copy = hero.querySelector<HTMLElement>('[data-hero="copy"]');
  if (!phone || !copy) throw new Error('The opening needs the hero it leads into.');

  let plan: JourneyPlan;
  let safer: Walk;
  let fastest: Walk;
  /** Length of the safer walk on the stage, before it leads on into the hero. */
  let stageLength = 0;
  let lamps: Lamp[] = [];
  let measured = '';
  let shown = window.scrollY;
  let frame = 0;
  let lastTime = 0;

  function measure() {
    const box = stage.getBoundingClientRect();
    const heroBox = hero.getBoundingClientRect();
    const phoneBox = phone!.getBoundingClientRect();
    const copyBox = copy!.getBoundingClientRect();
    return {
      width: stage.clientWidth,
      height: stage.clientHeight,
      shieldBottom: find('shield').getBoundingClientRect().bottom - box.top,
      phone: {
        left: phoneBox.left - box.left,
        top: phoneBox.top - heroBox.top,
        width: phoneBox.width,
      },
      copy: { left: copyBox.left - box.left, top: copyBox.top - heroBox.top },
    };
  }

  function drawTown() {
    const town = planTown(plan);
    for (const svg of journey.querySelectorAll<SVGSVGElement>('[data-scene="town"]')) {
      svg.setAttribute('viewBox', `0 0 ${town.width} ${town.height}`);
      const draw = (part: string, d: string) =>
        svg.querySelector(`[data-part="${part}"]`)?.setAttribute('d', d);
      draw('blocks', town.blocks);
      draw('windows', town.windows);
      draw('river', town.river);
      draw('park', town.park);
      draw('trees', town.trees);
      draw('streets', town.streets);
      draw('main-streets', town.mainStreets);
      draw('footpath', town.footpath);
      svg.style.setProperty('--river', `${town.riverWidth}px`);
    }
  }

  function drawWalk(name: 'safer' | 'fastest', d: string): Walk {
    const line = find<SVGPathElement>(name);
    const casing = find<SVGPathElement>(`${name}-casing`);
    line.setAttribute('d', d);
    casing.setAttribute('d', d);
    const length = line.getTotalLength();
    // The gap is longer than the line, so nothing shows past the drawn part.
    for (const path of [line, casing]) path.style.strokeDasharray = `${length} ${length + 40}`;
    return { line, casing, walker: find<SVGElement>(`${name}-walker`), length };
  }

  function drawLamps() {
    const count = Math.max(1, stageLength / LAMPS_ON_THE_WAY);
    const every = Math.max(38, count);
    const glow = Math.max(30, plan.park * 0.36);
    lampLayer.textContent = '';
    lamps = [];
    for (let at = every * 0.7, i = 0; at < stageLength; at += every, i += 1) {
      const p = safer.line.getPointAtLength(at);
      const q = safer.line.getPointAtLength(at + 1);
      const side = i % 2 ? 11 : -11; // alternate sides of the street
      const node = document.createElementNS(SVG, 'g');
      node.innerHTML =
        `<circle cx="${p.x}" cy="${p.y}" r="${glow}" fill="url(#journey-lamp)"/>` +
        `<circle cx="${p.x - (q.y - p.y) * side}" cy="${p.y + (q.x - p.x) * side}" r="2.6" class="journey-lamp"/>`;
      lampLayer.append(node);
      lamps.push({ node, at });
    }
  }

  const place = (node: HTMLElement | SVGElement, x: number, y: number) => {
    node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  };

  function build() {
    const measurements = measure();
    measured = JSON.stringify(measurements);
    plan = planJourney(measurements);
    const { startX, midX, endX, top, firstY, turnY, endY, park } = plan;

    stage.style.setProperty('--town-height', `${plan.height + TOWN_OVERHANG}px`);
    routes.setAttribute('viewBox', `0 0 ${plan.width} ${plan.height}`);
    drawTown();
    fastest = drawWalk('fastest', roundedPath(plan.fastest, CORNER_RADIUS));
    // Measured first without its tail: the part that is walked while pinned.
    stageLength = drawWalk('safer', roundedPath(plan.safer, CORNER_RADIUS)).length;
    safer = drawWalk('safer', roundedPath([...plan.safer, ...plan.tail], CORNER_RADIUS));
    drawLamps();

    place(fork, startX, firstY);
    place(stop, endX, endY);
    place(tags.fastest, startX - 18, (firstY + turnY) / 2);
    place(tags.safer, midX + 24, (firstY + turnY) / 2);
    place(tags.dark, startX - 18, (turnY + endY) / 2);
    place(tags.lit, endX + 28, (turnY + endY) / 2);
    // On a narrow screen there may be no room beside the line; better no label
    // than one that runs off the edge.
    tags.lit.hidden = plan.width - endX < 170;
    tags.dark.hidden = park < 56;

    // How far each walk has to go before the labels and the fork belong there.
    const toFork = firstY - top;
    at.fork = toFork;
    at.fastest = toFork + 34;
    at.safer = toFork + park * 0.9;
    at.dark = turnY - top + park * 0.55;
    at.lit = lengthOf(plan.safer) - park * 0.55;
  }
  const at = { fork: 0, fastest: 0, safer: 0, dark: 0, lit: 0 };

  function walkTo(walk: Walk, distance: number, walkerStaysTo: number) {
    const visible = distance > 0.5;
    for (const path of [walk.casing, walk.line]) {
      path.style.strokeDashoffset = `${walk.length - distance}`;
      path.style.visibility = visible ? 'visible' : 'hidden'; // no stray round cap at zero
    }
    const walking = visible && distance < walkerStaysTo;
    walk.walker.style.opacity = walking ? '1' : '0';
    if (walking) {
      const point = walk.line.getPointAtLength(distance);
      walk.walker.setAttribute('transform', `translate(${point.x} ${point.y})`);
    }
  }

  function showLine(line: HTMLElement, opacity: number, shift: number) {
    line.style.opacity = `${opacity}`;
    line.style.transform = `translateY(${shift}px)`;
  }

  function showTag(tag: HTMLElement, walked: number, from: number) {
    const shownness = smoothstep(0, 1, (walked - from) / 46);
    tag.style.opacity = `${shownness}`;
  }

  function render(scroll: number) {
    const start = journey.offsetTop;
    const span = Math.max(1, journey.offsetHeight - plan.height);
    const progress = reducedMotion ? 1 : (scroll - start) / span;
    const now = frameAt(progress);
    const walked = now.walked * stageLength;

    // Once the pin lets go, the line leads the page down into the hero.
    let lead = reducedMotion ? 1 : 0;
    if (!reducedMotion && progress >= 1) {
      const tailEnd = plan.tail[plan.tail.length - 1]?.[1] ?? plan.endY;
      const past = scroll - start - span;
      lead = Math.min(
        1,
        Math.max(0, (past + plan.height * 0.8 - plan.endY) / Math.max(1, tailEnd - plan.endY)),
      );
    }
    walkTo(safer, walked + (safer.length - stageLength) * lead, safer.length - 2);
    // Both walks keep the same pace, so the direct one arrives first.
    walkTo(fastest, Math.min(walked, fastest.length), fastest.length - 2);

    for (const lamp of lamps)
      lamp.node.style.opacity = `${smoothstep(lamp.at - 34, lamp.at + 8, walked)}`;
    fork.style.opacity = `${smoothstep(0, 1, (walked - at.fork) / 18)}`;
    stop.style.opacity = `${smoothstep(0, 1, (walked - fastest.length + 12) / 14)}`;
    stop.classList.toggle('has-arrived', walked >= stageLength - 1);
    showTag(tags.fastest, walked, at.fastest);
    showTag(tags.safer, walked, at.safer);
    showTag(tags.dark, walked, at.dark);
    showTag(tags.lit, walked, at.lit);

    if (!reducedMotion) {
      showLine(lineOne, now.lineOne, -16 * (1 - now.lineOne));
      showLine(lineTwo, now.lineTwo, 18 * (1 - now.lineTwo));
      cue.style.opacity = `${now.cue}`;
      // Out of the way of the map, and out of the tab order, once it has done its job.
      cue.style.visibility = now.cue === 0 ? 'hidden' : 'visible';
    }

    nightLayer.style.opacity = `${now.night}`;
    lampLayer.style.opacity = `${now.night}`;
    outline.style.opacity = `${now.night * 0.3}`;
    for (const [name, pair] of Object.entries(COLOURS)) {
      routes.style.setProperty(name, mix(pair, now.night));
    }
    journey.classList.toggle('is-night', now.isNight);
    journey.dataset.navTheme = now.isNight ? 'dark' : 'light';
    const time = clockText(now.minutes);
    if (clock.textContent !== time) clock.textContent = time;
  }

  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  /** Time constant of the follow, in ms: a wheel steps, a finger already glides. */
  const smoothing = coarse ? 45 : 85;

  function tick(time: number) {
    const elapsed = lastTime ? Math.min(64, time - lastTime) : 16;
    lastTime = time;
    const target = window.scrollY;
    const released = journey.offsetTop + journey.offsetHeight - plan.height;
    if (target >= released && shown >= released) {
      // Below the pin the line has to stay glued to the page it is drawn on.
      shown = target;
    } else {
      shown += (target - shown) * (1 - Math.exp(-elapsed / smoothing));
      // A flick can throw the page past the story. Do not play catch-up off screen.
      if (Math.abs(target - shown) < SETTLED || target > released + plan.height * 0.5) {
        shown = target;
      }
    }
    render(shown);
    if (shown === target) {
      frame = 0;
      lastTime = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  // Rebuilds when the layout really changed: a resize, a rotation, the web font
  // arriving. A phone's toolbar sliding away changes none of these (the stage is
  // sized in svh), so it never redraws the town mid-scroll.
  let rebuildFrame = 0;
  const rebuild = () => {
    cancelAnimationFrame(rebuildFrame);
    rebuildFrame = requestAnimationFrame(() => {
      if (JSON.stringify(measure()) === measured) return;
      build();
      render(shown);
    });
  };

  build();
  render(shown);

  const observer = new ResizeObserver(rebuild);
  for (const node of [stage, phone, copy]) observer.observe(node);
  void document.fonts?.ready.then(rebuild);
  if (!reducedMotion) window.addEventListener('scroll', wake, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', wake);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(rebuildFrame);
  };
}
