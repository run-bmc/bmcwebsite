import { buildSpriteSheet } from "./sprites";
import type { Species, Sprite } from "./sprites";

/** Must match .garden-background: cover, center top, drawn in 6px pixels. */
const SCENE = { width: 1344, height: 3168, pixel: 6 };
const LARGEST_PIXEL = { narrow: 5, wide: 8 };
const NARROW_PAGE = 700;
/** Critter pixels are drawn a little smaller than the background's. */
const CRITTER_SCALE = 0.9;
const FRAME_SECONDS = 1 / 24;
const FLIGHT_CYCLE = {
  butterfly: ["open", "half", "closed", "half"],
  bat: ["up", "mid", "down", "mid"],
};

/** Card edges are places to land, and spots the critters would be hidden behind. */
const CARD_SELECTOR = ".garden-surface, .garden-panel, .garden-nav-pill";

/** Landing spots painted into the background, in background pixels. */
const FLOWERS = [
  [101, 349], [116, 346], [108, 358], [137, 345], [133, 358], [158, 359],
  [26, 306], [38, 310], [10, 310], [17, 332], [93, 379], [183, 297],
];
const BRANCHES = [
  [14, 60], [8, 94], [30, 153], [46, 151], [97, 136], [140, 156],
  [170, 152], [193, 147], [190, 209], [206, 68], [214, 68],
];

type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

type Critter = Point & {
  species: Species;
  /** Flies over the cards instead of behind them. */
  inFront: boolean;
  vx: number;
  vy: number;
  target: Point;
  landing: boolean;
  /** Seconds left sitting still (or hovering, for the dragonfly). */
  resting: number;
  /** Seconds left before it looks for somewhere to land. */
  energy: number;
  facing: "right" | "left";
  clock: number;
  seed: number;
  unseen: number;
};

/** Phones get the first four. */
const CAST: Pick<Critter, "species" | "inFront">[] = [
  { species: "monarch", inFront: true },
  { species: "bat", inFront: false },
  { species: "swallowtail", inFront: false },
  { species: "dragonfly", inFront: true },
  { species: "monarch", inFront: false },
  { species: "bat", inFront: true },
  { species: "swallowtail", inFront: true },
];

type Firefly = Point & { seed: number };

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

/**
 * Starts the critters on two canvases that fill their parents, one behind the
 * cards and one in front. Returns a cleanup function.
 */
export function startCritters(canvas: HTMLCanvasElement, frontCanvas: HTMLCanvasElement): () => void {
  const parent = canvas.parentElement;
  const context = canvas.getContext("2d");
  const frontContext = frontCanvas.getContext("2d");
  if (!parent || !context || !frontContext) {
    return () => {};
  }

  const page = canvas.closest("main") ?? document.body;
  const sheet = buildSpriteSheet();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const critters: Critter[] = [];
  let fireflies: Firefly[] = [];
  let pixel = 0;
  let toCanvas = (x: number, y: number): Point => ({ x, y });
  let request = 0;
  let previous = 0;

  function resize() {
    const { width, height } = parent!.getBoundingClientRect();
    if (!width || !height) {
      return;
    }

    // Critter pixels follow the size of the background's. Tall pages blow the
    // background up, and phones have little room to fly in, so its pixels are
    // split into smaller ones there.
    const cover = Math.max(width / SCENE.width, height / SCENE.height);
    const scenePixel = SCENE.pixel * cover;
    const split = Math.ceil(
      scenePixel / (width < NARROW_PAGE ? LARGEST_PIXEL.narrow : LARGEST_PIXEL.wide),
    );
    const nextPixel = (scenePixel / split) * CRITTER_SCALE;
    const sceneLeft = (width - SCENE.width * cover) / 2;

    for (const layer of [canvas, frontCanvas]) {
      layer.width = Math.ceil(width / nextPixel);
      layer.height = Math.ceil(height / nextPixel);
      layer.style.width = `${layer.width * nextPixel}px`;
      layer.style.height = `${layer.height * nextPixel}px`;
    }
    toCanvas = (x, y) => ({
      x: (x * scenePixel + sceneLeft) / nextPixel,
      y: (y * scenePixel) / nextPixel,
    });

    const ratio = pixel / nextPixel;
    pixel = nextPixel;

    if (!critters.length) {
      populate(width);
    } else {
      for (const critter of critters) {
        critter.x *= ratio;
        critter.y *= ratio;
        if (critter.species !== "dragonfly") {
          critter.resting = 0;
        }
        chooseTarget(critter);
      }
    }

    if (reducedMotion.matches) {
      settle();
    }
    draw();
  }

  /** The part of the canvas that is on screen, in canvas pixels. */
  function visible(): Box {
    const rect = canvas.getBoundingClientRect();
    return {
      left: Math.max(0, -rect.left / pixel),
      top: Math.max(0, -rect.top / pixel),
      right: Math.min(canvas.width, (window.innerWidth - rect.left) / pixel),
      bottom: Math.min(canvas.height, (window.innerHeight - rect.top) / pixel),
    };
  }

  function cards(): Box[] {
    const origin = canvas.getBoundingClientRect();
    return Array.from(page.querySelectorAll(CARD_SELECTOR), (card) => {
      const rect = card.getBoundingClientRect();
      return {
        left: (rect.left - origin.left) / pixel,
        top: (rect.top - origin.top) / pixel,
        right: (rect.right - origin.left) / pixel,
        bottom: (rect.bottom - origin.top) / pixel,
      };
    });
  }

  function isClear(spot: Box, view: Box, obstacles: Box[]) {
    return (
      spot.left >= view.left &&
      spot.right <= view.right &&
      spot.top >= view.top &&
      spot.bottom <= view.bottom &&
      !obstacles.some(
        (card) =>
          spot.left < card.right &&
          spot.right > card.left &&
          spot.top < card.bottom &&
          spot.bottom > card.top,
      )
    );
  }

  /** A sprite's box when its middle is at the point. */
  function boxAround({ x, y }: Point, sprite: Sprite): Box {
    const left = x - sprite.width / 2;
    const top = y - sprite.height / 2;
    return { left, top, right: left + sprite.width, bottom: top + sprite.height };
  }

  /** Butterflies stand on flowers and card tops. Bats hang from branches and card bottoms. */
  function findPerch(species: Species): Point | undefined {
    const view = visible();
    const obstacles = cards();
    const hangs = species === "bat";
    const sprite = hangs ? sheet.bat.roost : sheet[species].open;
    const middle = (hangs ? sprite.height : -sprite.height) / 2;
    const taken = critters.filter((critter) => critter.species !== "dragonfly" && critter.landing);

    const spots = (hangs ? BRANCHES : FLOWERS).map(([x, y]) => toCanvas(x, y));
    for (const card of obstacles) {
      const inset = Math.min(8, (card.right - card.left) / 2);
      for (let tries = 0; tries < 2; tries += 1) {
        spots.push({
          x: between(card.left + inset, card.right - inset),
          y: hangs ? card.bottom : card.top,
        });
      }
    }

    const free = spots
      .map(({ x, y }) => ({ x: Math.round(x), y: y + middle }))
      .filter(
        (spot) =>
          isClear(boxAround(spot, sprite), view, obstacles) &&
          !taken.some(({ target }) => Math.hypot(target.x - spot.x, target.y - spot.y) < 20),
      );
    return free.length ? pick(free) : undefined;
  }

  function findAirspace(species: Species, avoid: Point[] = []): Point {
    const view = visible();
    const obstacles = cards();
    const sprite = Object.values(sheet[species])[0];
    let point = { x: 0, y: 0 };
    for (let tries = 0; tries < 40; tries += 1) {
      point = { x: between(view.left, view.right), y: between(view.top, view.bottom) };
      const crowded = avoid.some(({ x, y }) => Math.hypot(point.x - x, point.y - y) < 24);
      if (!crowded && isClear(boxAround(point, sprite), view, obstacles)) {
        break;
      }
    }
    return point;
  }

  function chooseTarget(critter: Critter) {
    const perch =
      critter.species !== "dragonfly" && critter.energy <= 0
        ? findPerch(critter.species)
        : undefined;
    critter.landing = Boolean(perch);
    critter.target = perch ?? findAirspace(critter.species);
  }

  function takeOff(critter: Critter) {
    critter.resting = 0;
    critter.energy = between(9, 20);
    critter.vy = critter.species === "bat" ? 14 : -12;
    chooseTarget(critter);
  }

  function enterFromSide(critter: Critter) {
    const view = visible();
    const fromLeft = Math.random() < 0.5;
    critter.x = fromLeft ? view.left - 14 : view.right + 14;
    critter.y = between(view.top, view.bottom);
    critter.vx = fromLeft ? 10 : -10;
    critter.vy = 0;
    critter.unseen = 0;
    critter.resting = 0;
    chooseTarget(critter);
  }

  function populate(width: number) {
    const cast = width < NARROW_PAGE ? CAST.slice(0, 4) : CAST;

    cast.forEach(({ species, inFront }) => {
      const start = findAirspace(species);
      const critter: Critter = {
        ...start,
        species,
        inFront,
        vx: 0,
        vy: 0,
        target: start,
        landing: false,
        resting: 0,
        energy: between(2, 16),
        facing: "right",
        clock: between(0, 4),
        seed: between(0, 100),
        unseen: 0,
      };
      critters.push(critter);
      chooseTarget(critter);
    });

    const view = visible();
    fireflies = Array.from({ length: width < NARROW_PAGE ? 9 : 18 }, () => ({
      x: between(view.left, view.right),
      y: between(view.top, view.bottom),
      seed: between(0, 100),
    }));
  }

  /** The still picture for people who prefer reduced motion. */
  function settle() {
    critters.forEach((critter) => {
      critter.landing = false;
    });
    critters.forEach((critter, index) => {
      const perch = critter.species === "dragonfly" ? undefined : findPerch(critter.species);
      const spot = perch ?? findAirspace(critter.species, critters.slice(0, index));
      Object.assign(critter, spot, { target: spot, landing: Boolean(perch), clock: 0 });
      critter.resting = perch ? 1 : 0;
    });
  }

  function steer(critter: Critter, speed: number, agility: number, weave: number, seconds: number) {
    const dx = critter.target.x - critter.x;
    const dy = critter.target.y - critter.y;
    const distance = Math.hypot(dx, dy);
    // Weave less on the way in, so a landing hits its spot.
    const wobble = Math.sin(critter.clock * 1.9 + critter.seed) * weave * Math.min(1, distance / 30);
    const angle = Math.atan2(dy, dx) + wobble;
    const pace = critter.landing ? Math.min(speed, 5 + distance * 1.5) : speed;
    const turn = Math.min(1, agility * seconds * (distance < 12 ? 3 : 1));
    critter.vx += (Math.cos(angle) * pace - critter.vx) * turn;
    critter.vy += (Math.sin(angle) * pace - critter.vy) * turn;
    return distance;
  }

  function update(critter: Critter, seconds: number, view: Box) {
    critter.clock += seconds;

    const seen =
      critter.x > view.left - 16 &&
      critter.x < view.right + 16 &&
      critter.y > view.top - 16 &&
      critter.y < view.bottom + 16;
    critter.unseen = seen ? 0 : critter.unseen + seconds;
    if (critter.unseen > 1.5) {
      enterFromSide(critter);
    }

    if (critter.resting > 0) {
      critter.resting -= seconds;
      if (critter.resting <= 0) {
        takeOff(critter);
      }
      return;
    }

    critter.energy -= seconds;
    const bat = critter.species === "bat";
    const dragonfly = critter.species === "dragonfly";
    const distance = dragonfly
      ? steer(critter, 62, 5, 0.2, seconds)
      : steer(critter, bat ? 36 : 15, bat ? 2.4 : 2.2, bat ? 0.9 : 1.1, seconds);

    critter.x += critter.vx * seconds;
    critter.y += critter.vy * seconds;
    if (Math.abs(critter.vx) > 3) {
      critter.facing = critter.vx > 0 ? "right" : "left";
    }

    if (critter.landing && distance < 1.5) {
      critter.x = critter.target.x;
      critter.y = critter.target.y;
      critter.vx = 0;
      critter.vy = 0;
      critter.clock = 0;
      critter.resting = bat ? between(8, 16) : between(4, 9);
    } else if (!critter.landing && distance < 6) {
      if (dragonfly) {
        critter.resting = between(0.8, 2.6);
      }
      chooseTarget(critter);
    }
  }

  function currentSprite(critter: Critter): { sprite: Sprite; lift: number } {
    const frames = sheet[critter.species];
    const { clock, seed } = critter;
    const perched = critter.landing && critter.resting > 0;

    if (critter.species === "dragonfly") {
      const hover = critter.resting > 0 ? Math.round(Math.sin(clock * 4)) : 0;
      return { sprite: Math.floor(clock * 14) % 2 ? frames.up : frames.down, lift: hover };
    }

    if (critter.species === "bat") {
      if (perched) {
        // Asleep, with a peek at you every few seconds.
        return { sprite: (clock + seed) % 5 > 3.8 ? frames.roostPeek : frames.roost, lift: 0 };
      }
      if (critter.vy > 13) {
        return { sprite: frames.mid, lift: 0 };
      }
      const step = Math.floor(clock * 13) % 4;
      return { sprite: frames[FLIGHT_CYCLE.bat[step]], lift: [-1, 0, 1, 0][step] };
    }

    if (perched) {
      // Wings fan slowly: mostly open, now and then folded.
      const step = Math.floor(clock * 5) % 14;
      return { sprite: step < 10 ? frames.open : frames[["half", "closed", "closed", "half"][step - 10]], lift: 0 };
    }
    // Bursts of flaps broken up by short glides.
    if ((clock + seed) % 2.8 > 2.3) {
      return { sprite: frames.open, lift: 0 };
    }
    const step = Math.floor(clock * 12) % 4;
    return { sprite: frames[FLIGHT_CYCLE.butterfly[step]], lift: [0, 1, 2, 1][step] };
  }

  function drawFirefly({ x, y, seed }: Firefly, seconds: number) {
    const glow = Math.sin(seconds * 1.3 + seed) + Math.sin(seconds * 0.7 + seed * 2) * 0.5;
    if (glow < 0) {
      return;
    }
    const left = Math.round(x);
    const top = Math.round(y);
    if (glow > 0.7) {
      context!.fillStyle = "rgba(196, 226, 92, 0.42)";
      context!.fillRect(left - 1, top, 3, 1);
      context!.fillRect(left, top - 1, 1, 3);
    }
    context!.fillStyle = glow > 0.7 ? "#fffbc4" : "rgba(214, 226, 120, 0.6)";
    context!.fillRect(left, top, 1, 1);
  }

  function draw(seconds = 0) {
    context!.clearRect(0, 0, canvas.width, canvas.height);
    frontContext!.clearRect(0, 0, canvas.width, canvas.height);
    fireflies.forEach((firefly) => drawFirefly(firefly, seconds));

    for (const critter of critters) {
      const { sprite, lift } = currentSprite(critter);
      const { left, top } = boxAround(critter, sprite);
      // Whole pixels only: this is what keeps the sprites crisp.
      // A still critter in front could sit on top of text, so keep those behind.
      const layer = critter.inFront && !reducedMotion.matches ? frontContext! : context!;
      layer.drawImage(sprite[critter.facing], Math.round(left), Math.round(top) - lift);
    }
  }

  function drift(firefly: Firefly, view: Box, now: number, seconds: number) {
    firefly.x += Math.sin(now * 0.5 + firefly.seed) * 3 * seconds;
    firefly.y += Math.cos(now * 0.4 + firefly.seed * 3) * 3 * seconds - seconds;
    if (firefly.y < view.top - 2 || firefly.y > view.bottom + 2) {
      firefly.x = between(view.left, view.right);
      firefly.y = between(view.top, view.bottom);
    }
  }

  function tick(time: number) {
    request = window.requestAnimationFrame(tick);
    const now = time / 1000;
    const elapsed = now - previous;
    if (elapsed < FRAME_SECONDS * 0.9) {
      return;
    }
    previous = now;

    const seconds = Math.min(elapsed, 0.1);
    const view = visible();
    critters.forEach((critter) => update(critter, seconds, view));
    fireflies.forEach((firefly) => drift(firefly, view, now, seconds));
    draw(now);
  }

  /** Anything resting takes off when the pointer comes close. */
  function startle(event: PointerEvent) {
    if (reducedMotion.matches) {
      return;
    }
    const origin = canvas.getBoundingClientRect();
    const x = (event.clientX - origin.left) / pixel;
    const y = (event.clientY - origin.top) / pixel;
    for (const critter of critters) {
      const perched = critter.landing && critter.resting > 0;
      if (perched && Math.hypot(critter.x - x, critter.y - y) < 11) {
        takeOff(critter);
      }
    }
  }

  function play() {
    window.cancelAnimationFrame(request);
    if (reducedMotion.matches) {
      settle();
      draw();
    } else {
      request = window.requestAnimationFrame(tick);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(parent);
  resize();
  play();
  reducedMotion.addEventListener("change", play);
  window.addEventListener("pointermove", startle, { passive: true });

  return () => {
    window.cancelAnimationFrame(request);
    observer.disconnect();
    reducedMotion.removeEventListener("change", play);
    window.removeEventListener("pointermove", startle);
  };
}
