// Pressing Ferris on the home page starts a crab rave: the official Crab Rave video plays in a
// small corner player from 1:00, and the crabs follow where the song is (see PARTS): they walk
// in, clap, stomp, slow down to hold their breath, and at 1:15 the drop hits and they flood the
// page. Scrubbing the video moves them along, and pausing it freezes them. The song is
// Noisestorm's, so it plays through YouTube's own player rather than from this site.

const VIDEO_ID = "LDU_Txk06tM"; // Noisestorm, "Crab Rave", the official upload
const MAX_CRABS = 60;
/** Where pressing Ferris starts the video, and where the drop hits, in seconds. */
const START_S = 60;
const DROP_S = 75;
/** How long to wait for the video to start before the crabs go on without it. */
const LOAD_WAIT_S = 6;
/** Crab Rave runs at 125 beats a minute. */
const BEAT_S = 60 / 125;

/**
 * Ferris from src/doodles/ferris.svg, cut into parts that move on their own: the arms wave from
 * the shoulder, the claws snap at the wrist, the legs scuttle, the eyes blink. The `crab-boil`
 * filter wobbles the lines a little, like hand-drawn animation.
 */
const RAVE_CRAB = `<svg viewBox="-4 -6 72 50" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" filter="url(#crab-boil)">
  <g class="rc-legs rc-legs-l"><path d="M17 27 L 10 34 M21 29 L 16 37" stroke="#a52b00" stroke-width="2.4"/></g>
  <g class="rc-legs rc-legs-r"><path d="M47 27 L 54 34 M43 29 L 48 37" stroke="#a52b00" stroke-width="2.4"/></g>
  <g class="rc-arm rc-arm-l">
    <path d="M15 22 C 9 21, 5 17, 6 11" stroke="#a52b00" stroke-width="2.4"/>
    <g class="rc-gear rc-kandi"><circle cx="8.2" cy="16.5" r="1.3" fill="#22d3ee"/><circle cx="7" cy="14.6" r="1.3" fill="#facc15"/><circle cx="9.8" cy="18" r="1.3" fill="#f472b6"/></g>
    <g class="rc-claw rc-claw-l"><path class="rc-gear rc-glow" d="M4 6 L -3 -4" stroke="var(--glow, #a3e635)" stroke-width="2.6"/><g class="rc-carried rc-hat-carried"><path d="M-2 1 C -1.5 -4, 8.5 -4, 9 1 Z" fill="var(--hat, #22d3ee)" stroke="#111" stroke-width="1.1"/><path d="M-4.5 1.3 C 0 0.3, 7 0.3, 11.5 1.3" stroke="#111" stroke-width="1.6"/></g><path d="M6 11 C 1 9, 1 3, 5 2 C 6 5, 8 6, 10 6 C 11 9, 9 11, 6 11 Z" fill="#f74c00" stroke="#a52b00" stroke-width="1.6"/></g>
  </g>
  <g class="rc-arm rc-arm-r">
    <path d="M49 22 C 55 21, 59 17, 58 11" stroke="#a52b00" stroke-width="2.4"/>
    <g class="rc-gear rc-kandi"><circle cx="55.8" cy="16.5" r="1.3" fill="#a3e635"/><circle cx="57" cy="14.6" r="1.3" fill="#f472b6"/><circle cx="54.2" cy="18" r="1.3" fill="#22d3ee"/></g>
    <g class="rc-claw rc-claw-r"><path class="rc-gear rc-glow" d="M60 6 L 67 -4" stroke="var(--glow2, #f472b6)" stroke-width="2.6"/><g class="rc-carried rc-shades-carried"><path d="M56 -1 L 60.5 -1 C 60.5 1.6, 59.6 2.4, 58.2 2.4 C 56.8 2.4, 56 1.6, 56 -1 Z M 62.5 -1 L 67 -1 C 67 1.6, 66.2 2.4, 64.8 2.4 C 63.4 2.4, 62.5 1.6, 62.5 -1 Z" fill="#111"/><path d="M60.5 -0.5 L 62.5 -0.5" stroke="#111" stroke-width="0.9"/></g><path d="M58 11 C 63 9, 63 3, 59 2 C 58 5, 56 6, 54 6 C 53 9, 55 11, 58 11 Z" fill="#f74c00" stroke="#a52b00" stroke-width="1.6"/></g>
  </g>
  <g class="rc-body">
    <path d="M12 26 C 11 20, 14 16, 18 15 C 19 12, 22 11, 24 13 C 26 10, 29 10, 30.5 12.5 C 32 10, 35 10, 37 12.5 C 39 10.5, 42 11, 43 14 C 48 14, 53 19, 52 26 C 46 31, 18 31, 12 26 Z" fill="#f74c00" stroke="#a52b00" stroke-width="1.6"/>
    <g class="rc-eyes">
      <circle cx="26" cy="21" r="3.2" fill="#111"/><circle cx="38" cy="21" r="3.2" fill="#111"/>
      <circle cx="27.1" cy="19.9" r="1.1" fill="#fff"/><circle cx="39.1" cy="19.9" r="1.1" fill="#fff"/>
    </g>
    <path d="M28.5 25 C 30.5 28, 33.5 28, 35.5 25" stroke="#111" stroke-width="1.4"/>
    <g class="rc-gear rc-shades">
      <path d="M21.5 18.5 L 30 18.5 C 30 23, 28.5 24.5, 25.8 24.5 C 23 24.5, 21.5 23, 21.5 18.5 Z M34 18.5 L 42.5 18.5 C 42.5 23, 41 24.5, 38.2 24.5 C 35.5 24.5, 34 23, 34 18.5 Z" fill="#111"/>
      <path d="M30 19.5 L 34 19.5 M 21.5 18.8 L 18 17.5 M 42.5 18.8 L 46 17.5" stroke="#111" stroke-width="1.3"/>
      <path d="M23.5 20 L 26 20" stroke="#67e8f9" stroke-width="1" opacity="0.9"/>
      <path d="M36 20 L 38.5 20" stroke="#67e8f9" stroke-width="1" opacity="0.9"/>
    </g>
    <g class="rc-gear rc-hat">
      <path d="M21 13 C 22 6, 42 6, 43 13 Z" fill="var(--hat, #22d3ee)" stroke="#111" stroke-width="1.3"/>
      <path d="M16 13.5 C 25 11.5, 39 11.5, 48 13.5" stroke="#111" stroke-width="2.2"/>
    </g>
  </g>
</svg>`;

/** The line-wobble filter, defined once for every crab. */
const BOIL_FILTER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="crab-boil" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="1" seed="1">
      <animate attributeName="seed" values="1;2;3" dur="${BEAT_S * 1.5}s" calcMode="discrete" repeatCount="indefinite"/>
    </feTurbulence>
    <feDisplacementMap in="SourceGraphic" scale="1.6"/>
  </filter>
</svg>`;

const between = (lo: number, hi: number): number => lo + Math.random() * (hi - lo);

const NEON = ["#a3e635", "#f472b6", "#22d3ee", "#facc15", "#c084fc"];
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

/** Each raver's own glow stick colours, and a bucket hat for about one in three. */
function dressUp(crab: HTMLElement): void {
  crab.style.setProperty("--glow", pick(NEON));
  crab.style.setProperty("--glow2", pick(NEON));
  crab.style.setProperty("--hat", pick(NEON));
  if (Math.random() < 0.35) crab.classList.add("has-hat");
}

/** The crowd's moves at the drop, from the Crab Rave video: the plain wave, an above-the-head
 * clap, a side-to-side shuffle, and claws swung down low then thrown up high. */
const MOVES = ["move-wave", "move-clap", "move-side", "move-pump"] as const;

/** One crab at a random spot, with its own size, tilt, scuttle and timing. */
function makeCrab(rush: boolean): HTMLElement {
  const size = between(48, 130);
  const crab = document.createElement("div");
  crab.className = "crab";
  crab.style.width = `${size}px`;
  // Anywhere but on the stage, which takes the bottom middle of the screen.
  let x = 0;
  let y = 0;
  do {
    x = between(0, 100);
    y = between(4, 100);
  } while (y > 62 && Math.abs(x - 50) < 32);
  crab.style.left = `calc(${x}vw - ${size / 2}px)`;
  crab.style.top = `calc(${y}vh - ${size * 0.7}px)`;
  // Crabs walk sideways: back and forth over their own stretch of floor.
  crab.style.setProperty("--scuttle", `${between(30, 160) * (Math.random() < 0.5 ? -1 : 1)}px`);
  crab.style.setProperty("--scuttle-time", `${BEAT_S * Math.round(between(4, 9))}s`);
  // Most dance on the beat; a few at double time. Delays land on half beats so they stay in time.
  // Loosely, like a real crowd: each a touch fast or slow, and a little off the half beat.
  const beat = (Math.random() < 0.2 ? BEAT_S / 2 : BEAT_S) * between(0.94, 1.06);
  crab.style.setProperty("--beat", `${beat}s`);
  crab.style.setProperty("--offset", `${(-Math.round(between(0, 8)) * BEAT_S) / 2 + between(-0.09, 0.09)}s`);
  crab.style.setProperty("--tilt", `${between(-12, 12)}deg`);
  dressUp(crab);
  crab.classList.add(pick(MOVES));
  // Every crab waddles in quickly, sideways, from the nearer edge of the screen; faster at a drop.
  const px = (x / 100) * window.innerWidth;
  crab.style.left = `${px - size / 2}px`;
  const fromLeft = px < window.innerWidth / 2;
  crab.style.setProperty("--enter", `${fromLeft ? -(px + size) : window.innerWidth - px + size}px`);
  const enter = rush ? between(0.6, 1) : between(1, 1.6);
  crab.style.setProperty("--enter-time", `${enter}s`);
  crab.style.setProperty("--waddles", `${Math.round(enter / 0.14)}`);
  crab.classList.add("walk-in");
  const bob = document.createElement("div");
  bob.className = "crab-bob";
  bob.innerHTML = RAVE_CRAB;
  crab.append(bob);
  return crab;
}

/** The parts of a crab whose pose a change of dance blends across. */
const PARTS_TO_BLEND = ".crab-bob, .rc-arm, .rc-legs, .rc-claw";

/** A 2D transform's translation, rotation and scale. */
function pose(el: Element): { x: number; y: number; r: number; sx: number; sy: number } {
  const m = new DOMMatrixReadOnly(getComputedStyle(el).transform === "none" ? undefined : getComputedStyle(el).transform);
  const sx = Math.hypot(m.a, m.b) || 1;
  return { x: m.e, y: m.f, r: (Math.atan2(m.b, m.a) * 180) / Math.PI, sy: (m.a * m.d - m.b * m.c) / sx || 1, sx };
}

/**
 * Switches a crab to another dance, easing from where its body and limbs are into the new move
 * instead of snapping: the difference rides on the separate translate, rotate and scale
 * properties, which add to the animated transform, and fades out over about a beat.
 */
function setDance(crab: HTMLElement, dance: string): void {
  if (crab.dataset["dance"] === dance) return;
  const parts = [...crab.querySelectorAll(PARTS_TO_BLEND)];
  const before = parts.map(pose);
  crab.dataset["dance"] = dance;
  parts.forEach((el, i) => {
    const a = before[i];
    if (!a) return;
    const b = pose(el);
    let dr = a.r - b.r;
    if (dr > 180) dr -= 360;
    if (dr < -180) dr += 360;
    el.animate(
      [
        { translate: `${a.x - b.x}px ${a.y - b.y}px`, rotate: `${dr}deg`, scale: `${a.sx / b.sx} ${a.sy / b.sy}` },
        { translate: "0 0", rotate: "0deg", scale: "1 1" },
      ],
      { duration: BEAT_S * 1000 * 1.2, easing: "ease-out", composite: "replace" },
    );
  });
}

/**
 * What the crabs do at each part of the song, following the Crab Rave video: a chill sway, a
 * clap at 0:28, stomping from 0:37, walking from 1:00, the above-the-head clap at 1:07, slowing
 * down at 1:13 to hold their breath, the drop at 1:15, chill again from 1:45, and the same
 * build into a second drop at 2:16, then chill from 2:47. More crabs walk in from the edges all
 * the way to the drop: each part's crowd grows from `from` to `to`.
 */
const PARTS = [
  { at: 0, phase: "chill", from: 2, to: 8 },
  { at: 28, phase: "clap", from: 8, to: 12 },
  { at: 37, phase: "stomp", from: 12, to: 20 },
  { at: 60, phase: "walk", from: 20, to: 28 },
  { at: 67, phase: "clap", from: 28, to: 34 },
  { at: 73, phase: "hold", from: 34, to: 34 },
  { at: DROP_S, phase: "drop", from: MAX_CRABS, to: MAX_CRABS },
  { at: 105, phase: "chill", from: 30, to: 30 },
  // The second drop at 2:16, with the same lead-up as the first.
  { at: 112, phase: "stomp", from: 30, to: 32 },
  { at: 121, phase: "walk", from: 32, to: 34 },
  { at: 128, phase: "clap", from: 34, to: 36 },
  { at: 134, phase: "hold", from: 36, to: 36 },
  { at: 136, phase: "drop", from: MAX_CRABS, to: MAX_CRABS },
  { at: 167, phase: "chill", from: 30, to: 30 },
] as const;
type Phase = (typeof PARTS)[number]["phase"];

/** The part of the song at `t` seconds, and how many crabs it calls for. */
function phaseAt(t: number): { phase: Phase; crabs: number } {
  let i = 0;
  while (i + 1 < PARTS.length && (PARTS[i + 1]?.at ?? Infinity) <= t) i += 1;
  const part = PARTS[i] ?? PARTS[0];
  const next = PARTS[i + 1]?.at ?? part.at + 60;
  const into = Math.min(1, Math.max(0, (t - part.at) / (next - part.at)));
  return { phase: part.phase, crabs: Math.round(part.from + into * (part.to - part.from)) };
}

/** The parts of YouTube's IFrame Player API this uses. */
interface YTPlayer {
  getCurrentTime(): number;
  getPlayerState(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  destroy(): void;
}
interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      host: string;
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: { onStateChange: (e: { data: number }) => void };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Loads YouTube's player API once. */
function loadYouTube(): Promise<YTNamespace> {
  return new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const before = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      before?.();
      if (window.YT) resolve(window.YT);
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.append(tag);
    }
  });
}

/** Show lasers: beams fanning out of both bottom corners, sweeping on the beat. They only
 * shine at the drop (see global.css). */
function makeLasers(): HTMLElement {
  const lasers = document.createElement("div");
  lasers.className = "crab-lasers";
  const colours = ["#22d3ee", "#a3e635", "#f472b6", "#facc15"];
  for (const side of ["left", "right"] as const) {
    colours.forEach((colour, i) => {
      const beam = document.createElement("div");
      beam.className = `crab-laser crab-laser-${side}`;
      beam.style.setProperty("--laser", colour);
      beam.style.setProperty("--spread", `${12 + i * 13}deg`);
      beam.style.animationDelay = `${(-i * BEAT_S) / 2}s`;
      lasers.append(beam);
    });
  }
  return lasers;
}

/** A crab that dances to the stage's count: on the beat, all together. */
function stageCrab(className: string, tilt: number): HTMLElement {
  const crab = document.createElement("div");
  crab.className = `crab ${className}`;
  crab.dataset["dance"] = "drop";
  crab.style.setProperty("--scuttle", "0px");
  crab.style.setProperty("--beat", `${BEAT_S}s`);
  crab.style.setProperty("--offset", "0s");
  crab.style.setProperty("--tilt", `${tilt}deg`);
  dressUp(crab);
  const bob = document.createElement("div");
  bob.className = "crab-bob";
  bob.innerHTML = RAVE_CRAB;
  crab.append(bob);
  return crab;
}

/** A shoulder camera with a blinking REC light, for the cameraman crab. */
const CAMERA = `<svg viewBox="0 0 60 34" aria-hidden="true">
  <rect x="2" y="9" width="38" height="20" rx="3" fill="#1f2937" stroke="#111" stroke-width="1.5"/>
  <rect x="8" y="3" width="16" height="7" rx="2" fill="#374151" stroke="#111" stroke-width="1.2"/>
  <path d="M40 12 L 56 6 L 56 32 L 40 26 Z" fill="#111827" stroke="#111" stroke-width="1.5"/>
  <circle cx="56" cy="19" r="4" fill="#60a5fa" stroke="#111" stroke-width="1"/>
  <circle class="crab-rec" cx="9" cy="15" r="2.6" fill="#ef4444"/>
  <text x="14" y="17.5" font-size="6" font-weight="700" fill="#fca5a5" font-family="Helvetica, Arial, sans-serif">REC</text>
</svg>`;

/** The stage that rises at the drop: a lead Ferris in the spotlight, backup crabs dancing in
 * step either side, and a cameraman crab filming it all. */
function makeStage(): HTMLElement {
  const stage = document.createElement("div");
  stage.className = "crab-stage";
  const spot = document.createElement("div");
  spot.className = "crab-spotlight";
  const dancers = document.createElement("div");
  dancers.className = "crab-dancers";
  dancers.append(
    stageCrab("crab-backup move-side", -8),
    stageCrab("crab-backup move-clap", 8),
    stageCrab("crab-lead move-pump", 0),
    stageCrab("crab-backup move-clap", -8),
    stageCrab("crab-backup move-side", 8),
  );
  const floor = document.createElement("div");
  floor.className = "crab-floor";
  const cameraman = document.createElement("div");
  cameraman.className = "crab-cameraman";
  const camCrab = stageCrab("crab-camera-body", 0);
  const camera = document.createElement("div");
  camera.className = "crab-camera";
  camera.innerHTML = CAMERA;
  cameraman.append(camCrab, camera);
  stage.append(spot, dancers, floor, cameraman);
  return stage;
}

/**
 * A tossed crab drifts on at the speed it was thrown, as if in space: it spins with its sideways
 * speed, slows only gently, bounces off the screen edges, then settles back into the dance.
 */
function toss(crab: HTMLElement, vx0: number, vy0: number): void {
  crab.classList.add("flying");
  let x = crab.offsetLeft;
  let y = crab.offsetTop;
  let vx = Math.max(-4000, Math.min(4000, vx0));
  let vy = Math.max(-4000, Math.min(4000, vy0));
  let spin = vx * 0.4;
  let angle = 0;
  let then = performance.now();
  const step = (now: number): void => {
    if (!crab.isConnected || crab.classList.contains("held")) return;
    const dt = Math.min(0.05, (now - then) / 1000);
    then = now;
    // Barely any drag, like floating in space.
    const drag = Math.pow(0.55, dt);
    vx *= drag;
    vy *= drag;
    spin *= drag;
    x += vx * dt;
    y += vy * dt;
    angle += spin * dt;
    const w = crab.offsetWidth;
    const h = crab.offsetHeight;
    const maxX = window.innerWidth - w;
    const maxY = window.innerHeight - h;
    if (x < 0 || x > maxX) {
      x = Math.max(0, Math.min(maxX, x));
      vx = -vx * 0.8;
      spin = -spin * 0.8;
    }
    if (y < 0 || y > maxY) {
      y = Math.max(0, Math.min(maxY, y));
      vy = -vy * 0.8;
    }
    crab.style.left = `${x}px`;
    crab.style.top = `${y}px`;
    crab.style.rotate = `${angle}deg`;
    if (Math.hypot(vx, vy) > 25) {
      requestAnimationFrame(step);
      return;
    }
    // Come to rest upright, then back to dancing.
    crab.classList.remove("flying");
    crab.style.transition = "rotate 0.5s ease-out";
    crab.style.rotate = `${Math.round(angle / 360) * 360}deg`;
    window.setTimeout(() => {
      crab.style.transition = "";
      crab.style.rotate = "";
    }, 520);
    crab.classList.add("settled");
  };
  requestAnimationFrame(step);
}

/** Grab a crab to carry it around (it wiggles in your hand) and drop it anywhere to dance there;
 * a plain click makes it hop. */
function playWithCrabs(layer: HTMLElement): void {
  layer.addEventListener("pointerdown", (e) => {
    const crab = (e.target as Element | null)?.closest<HTMLElement>(".crab");
    if (!crab || crab.closest(".crab-stage")) return;
    e.preventDefault();
    const box = crab.getBoundingClientRect();
    const grabX = e.clientX - box.left;
    const grabY = e.clientY - box.top;
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    // Recent pointer positions, for the speed of a toss.
    const trail: { x: number; y: number; t: number }[] = [];
    crab.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent): void => {
      trail.push({ x: ev.clientX, y: ev.clientY, t: performance.now() });
      if (trail.length > 6) trail.shift();
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
      if (!moved) {
        moved = true;
        crab.classList.remove("walk-in", "settled", "hop", "flying");
        crab.classList.add("held");
      }
      crab.style.left = `${ev.clientX - grabX}px`;
      crab.style.top = `${ev.clientY - grabY}px`;
    };
    const up = (): void => {
      crab.removeEventListener("pointermove", move);
      if (moved) {
        crab.classList.remove("held");
        const first = trail[0];
        const last = trail[trail.length - 1];
        const dt = first && last ? (last.t - first.t) / 1000 : 0;
        const vx = dt > 0 && first && last ? (last.x - first.x) / dt : 0;
        const vy = dt > 0 && first && last ? (last.y - first.y) / dt : 0;
        if (Math.hypot(vx, vy) > 150 && performance.now() - (last?.t ?? 0) < 80) toss(crab, vx, vy);
        else crab.classList.add("settled");
      } else {
        crab.classList.remove("hop");
        void crab.offsetWidth;
        crab.classList.add("hop");
      }
    };
    crab.addEventListener("pointermove", move);
    crab.addEventListener("pointerup", up, { once: true });
    crab.addEventListener("pointercancel", up, { once: true });
  });
}

function startRave(ferris: HTMLButtonElement): void {
  if (document.getElementById("crab-rave")) return;
  const ferrisDoodle = ferris.innerHTML;

  const root = document.documentElement;
  root.classList.add("crab-raving");
  root.dataset["crabPhase"] = "chill";
  // Ferris in the intro stays still until the drop, then dances (see the tick below).
  const ferrisDances = (on: boolean): void => {
    if (on === ferris.classList.contains("crab-dancing")) return;
    ferris.innerHTML = on ? RAVE_CRAB : ferrisDoodle;
    ferris.classList.toggle("crab-dancing", on);
    if (on) ferris.dataset["dance"] = "drop";
    else delete ferris.dataset["dance"];
  };

  const layer = document.createElement("div");
  layer.id = "crab-rave";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = BOIL_FILTER;
  layer.append(makeLasers(), makeStage());

  const playerBox = document.createElement("div");
  playerBox.className = "crab-player";
  const slot = document.createElement("div");
  const stop = document.createElement("button");
  stop.type = "button";
  stop.className = "crab-stop";
  stop.textContent = "✕ Stop";
  stop.setAttribute("aria-label", "Stop the crab rave");
  // The video sits behind the rave; the stop button stays on top of everything.
  playerBox.append(slot);
  document.body.append(playerBox, layer, stop);

  let player: YTPlayer | undefined;
  let stopped = false;
  void loadYouTube().then((YT) => {
    if (stopped) return;
    player = new YT.Player(slot, {
      host: "https://www.youtube-nocookie.com",
      videoId: VIDEO_ID,
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 1, start: START_S, rel: 0, playsinline: 1 },
      // It never stops on its own: at the end, back to 1:00 for another build and drop.
      events: {
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.ENDED) {
            player?.seekTo(START_S, true);
            player?.playVideo();
          }
        },
      },
    });
  });

  // Follow the song: the phase, the crowd's size, and frozen while the video is paused. Until
  // the video is really playing (loading, an ad, or blocked), a clock from the click stands in.
  // Once it has played, the video's own position rules, even while it buffers after a jump.
  const clickedAt = performance.now();
  let hasPlayed = false;
  const tick = window.setInterval(() => {
    const state = player?.getPlayerState?.();
    if (state === window.YT?.PlayerState.PLAYING) hasPlayed = true;
    const paused = state === window.YT?.PlayerState.PAUSED;
    root.classList.toggle("crab-paused", paused);
    if (paused) return;
    // Until the video plays, only Ferris dances. If it hasn't started after a few seconds
    // (blocked, or stuck on an ad), a clock takes over so the rave still happens.
    const waited = (performance.now() - clickedAt) / 1000;
    if (!(hasPlayed && player) && waited < LOAD_WAIT_S) return;
    const t = hasPlayed && player ? player.getCurrentTime() : START_S + waited - LOAD_WAIT_S;
    const { phase, crabs } = phaseAt(t);
    if (root.dataset["crabPhase"] !== phase) {
      root.dataset["crabPhase"] = phase;
      // Not all at once: each crab picks up the new dance in its own time, within a beat or so.
      for (const crab of layer.querySelectorAll<HTMLElement>(".crab")) {
        if (crab.classList.contains("crab-lead") || crab.classList.contains("crab-backup")) {
          // The lead, then the backups, walk on in the held breath and dance from the drop.
          setDance(crab, phase === "drop" ? "drop" : "walk");
        } else if (crab.closest(".crab-stage")) {
          setDance(crab, phase);
        } else {
          window.setTimeout(() => setDance(crab, phase), between(0, BEAT_S * 1500));
        }
      }
      ferrisDances(phase === "drop");
    }
    const here = layer.querySelectorAll<HTMLElement>(".crab:not(.crab-stage .crab):not(.leaving)");
    if (here.length < crabs) {
      // Arrive on the half beat: a trickle while it builds, a flood at the drop.
      const add = phase === "drop" ? 3 : 1;
      for (let i = 0; i < Math.min(add, crabs - here.length); i += 1) {
        const crab = makeCrab(phase === "drop");
        crab.dataset["dance"] = phase;
        layer.append(crab);
      }
    } else if (here.length > crabs) {
      // Too many for this part: the extras fade away rather than vanish.
      for (let i = crabs; i < here.length; i += 1) {
        const crab = here[i];
        if (!crab || crab.classList.contains("leaving")) continue;
        // Waddle off the nearer edge.
        const box = crab.getBoundingClientRect();
        const toLeft = box.left + box.width / 2 < window.innerWidth / 2;
        crab.style.setProperty("--exit", `${toLeft ? -(box.right + 20) : window.innerWidth - box.left + 20}px`);
        crab.classList.remove("walk-in", "settled", "hop");
        crab.classList.add("leaving");
        window.setTimeout(() => crab.remove(), 1000);
      }
    }
  }, (BEAT_S * 1000) / 2);

  const end = (): void => {
    stopped = true;
    window.clearInterval(tick);
    player?.destroy();
    layer.remove();
    playerBox.remove();
    stop.remove();
    ferris.classList.remove("crab-dancing");
    delete ferris.dataset["dance"];
    ferris.innerHTML = ferrisDoodle;
    root.classList.remove("crab-raving", "crab-paused");
    delete root.dataset["crabPhase"];
    document.removeEventListener("keydown", onKey);
    ferris.focus();
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") end();
  };
  stop.addEventListener("click", end);
  document.addEventListener("keydown", onKey);
  playWithCrabs(layer);
}

const ferris = document.getElementById("ferris");
if (ferris instanceof HTMLButtonElement) {
  ferris.addEventListener("click", () => startRave(ferris));
}
export {};
