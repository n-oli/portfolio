// Runs the Game of Life board on the home page.
//
// At rest nothing here is running: the name is a plain SVG and the canvas is hidden. The canvas only
// takes over while cells are moving. Every generation is kept, packed to one bit per cell, so
// "Rewind" plays back what actually happened instead of faking a reverse.
import {
  ARRIVAL,
  BOARDS,
  glider,
  nameBlocks,
  nameState,
  pack,
  same,
  seedState,
  step,
  unpack,
  type Board,
  type Cell,
} from "../lib/life.mjs";

type Mode = "rest" | "arrive" | "run" | "settled" | "rewind";

const SLOW = 1000 / 120; // generations per second while the glider approaches
const FAST = 60;
const RAMP = 900; // milliseconds; how gently it gets from one to the other
const MAX_APPROACH = 40; // for gliders that start far away, stop crawling after this many
const MAX_GENERATIONS = 3000; // per launch, in case a stray glider circles the board forever
const SLICE = 120; // how many generations to compute at a time when reduced motion skips the show
const PAUSE_WHEN_SETTLED = 1400;

export function startNameBoard(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>("[data-board]")!;
  const canvas = frame.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const status = root.querySelector<HTMLElement>("[data-status]")!;
  const announcer = root.querySelector<HTMLElement>("[data-announce]")!;
  const sendButton = root.querySelector<HTMLButtonElement>("[data-send]")!;
  const rewindButton = root.querySelector<HTMLButtonElement>("[data-rewind]")!;
  const sight = root.querySelector<HTMLButtonElement>("[data-sight]")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- The board and its history ----------

  let board: Board = BOARDS.wide;
  let name = nameState(board);
  let blocks = nameBlocks(board);

  let head = name.slice(); // the newest generation
  let spare = head.slice(); // scratch space for step()
  let view = head.slice(); // the generation on screen
  let history: Uint8Array[] = []; // history[g] is generation g
  let index = new Map<number, number>(); // hash of a generation → which one it was
  let settledAt = -1;
  let limit = MAX_GENERATIONS; // the generation to give up at

  let mode: Mode = "rest";
  let shown = 0;
  let clock = 0; // like `shown`, but fractional
  let speed = SLOW;
  let approachEnds = 0;
  let isTheLaunch = false; // true only for an undisturbed "Send 1729 glider"
  let launchNext = false; // a launch is waiting for the rewind to finish
  let rewindFrom = 0;
  let timer = 0;

  function remember(bits: Uint8Array) {
    let hash = 2166136261;
    for (const byte of bits) hash = Math.imul(hash ^ byte, 16777619);
    const earlier = index.get(hash);
    if (earlier !== undefined && same(history[earlier], bits)) {
      // This generation has happened before, so from `earlier` on the board only repeats itself.
      settledAt = earlier;
      history.length = earlier + 1;
      return;
    }
    index.set(hash, history.length);
    history.push(bits);
    if (history.length > limit) settledAt = limit;
  }

  /** Makes sure generation g exists, unless the board settles first. */
  function computeUpTo(g: number) {
    while (settledAt < 0 && history.length <= g) {
      step(head, spare, board.w, board.h);
      [head, spare] = [spare, head];
      remember(pack(head));
    }
  }

  function show(g: number) {
    shown = g;
    unpack(history[g], view);
    draw();
  }

  /** Adds a glider to the generation on screen and forgets everything that came after it. */
  function release(cells: Cell[]) {
    clearTimeout(timer);
    if (mode === "rest") {
      measure(); // the page may have shifted since, for example when the fonts loaded
      history = [pack(name)];
      shown = 0;
      view.set(name);
    }
    const g = shown;
    const without = view.slice();
    for (const [x, y] of cells) view[wrap(y, board.h) * board.w + wrap(x, board.w)] = 1;

    // Look ahead with and without the glider. Until it touches something, the two runs differ by
    // exactly its five cells.
    let a = without;
    let b = view.slice();
    let nextA = a.slice();
    let nextB = b.slice();
    let contact = MAX_APPROACH;
    for (let i = 1; i < MAX_APPROACH; i++) {
      step(a, nextA, board.w, board.h);
      step(b, nextB, board.w, board.h);
      [a, nextA] = [nextA, a];
      [b, nextB] = [nextB, b];
      if (count(b) !== count(a) + 5) {
        contact = i;
        break;
      }
    }

    history.length = g;
    index = new Map([...index].filter(([, seen]) => seen < g));
    settledAt = -1;
    limit = g + MAX_GENERATIONS;
    head.set(view);
    remember(pack(head));

    if (mode !== "run") speed = SLOW;
    approachEnds = g + contact;
    clock = g;
    setMode("run");
    announce("Glider launched.");
    show(g);
    advance();
  }

  /** Animates the run. With reduced motion, works out how it ends, slice by slice, and shows that. */
  function advance() {
    clearTimeout(timer);
    if (!calm.matches) return play();
    computeUpTo(history.length - 1 + SLICE);
    if (settledAt >= 0) return settle();
    setStatus("Computing…");
    timer = window.setTimeout(advance);
  }

  function launch() {
    release(board.launch);
    isTheLaunch = true;
  }

  function settle() {
    show(settledAt);
    setMode("settled");
    announce(status.textContent!);
    if (isTheLaunch && !calm.matches) timer = window.setTimeout(rewind, PAUSE_WHEN_SETTLED);
  }

  function rewind() {
    clearTimeout(timer);
    if (mode === "rest" || mode === "rewind") return;
    if (mode === "arrive" || calm.matches) return rest();
    rewindFrom = shown;
    clock = 0;
    setMode("rewind");
    play();
  }

  function rest() {
    clearTimeout(timer);
    const wasDisturbed = mode === "settled" || mode === "rewind" || mode === "run";
    history = [];
    index.clear();
    settledAt = -1;
    isTheLaunch = false;
    // Disabling a focused button drops the focus, so hand it to its neighbour first
    if (document.activeElement === rewindButton) sendButton.focus();
    setMode("rest");
    if (launchNext) {
      launchNext = false;
      launch();
    } else if (wasDisturbed) {
      announce("Rewound. The board spells Nabin Oli again.");
    }
  }

  // ---------- The animation loop. It only exists while something is moving. ----------

  let raf = 0;
  let last = 0;
  let onScreen = true;

  function play() {
    const moving = mode === "arrive" || mode === "run" || mode === "rewind";
    if (raf || !moving || calm.matches || !onScreen || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function tick(now: number) {
    raf = 0;
    const elapsed = Math.min(Math.max(now - last, 0), 100);
    last = now;
    if (mode === "arrive") tickArrive(elapsed);
    else if (mode === "run") tickRun(elapsed);
    else if (mode === "rewind") tickRewind(elapsed);
    if (!raf && (mode === "arrive" || mode === "run" || mode === "rewind")) {
      raf = requestAnimationFrame(tick);
    }
  }

  function tickArrive(elapsed: number) {
    clock += elapsed / 250;
    const g = Math.floor(clock);
    if (g >= ARRIVAL) rest();
    else if (g !== shown) show(g);
  }

  function tickRun(elapsed: number) {
    clock += (speed * elapsed) / 1000;
    if (clock >= approachEnds) speed = Math.min(FAST, speed * Math.exp(elapsed / RAMP));

    // Once it is quick, only draw every other generation. Most of the debris blinks with period 2,
    // and this way it looks still instead of flickering.
    let g = Math.floor(clock);
    if (speed > 12 && g % 2 === 0) g--;
    if (g <= shown) return;

    // Stay two generations ahead of the screen, so a period-2 ending is spotted before it is passed
    computeUpTo(g + 2);
    if (settledAt >= 0 && g >= settledAt) return settle();
    show(g);
    setStatus(`Gen ${g}`);
  }

  function tickRewind(elapsed: number) {
    clock += elapsed / (600 + 2200 * Math.sqrt(Math.min(1, rewindFrom / 1729)));
    if (clock >= 1) return rest();
    const eased = clock < 0.5 ? 4 * clock ** 3 : 1 - 4 * (1 - clock) ** 3;
    let g = Math.floor(rewindFrom * (1 - eased));
    if (g > 60 && g % 2 === 0) g--;
    if (g < shown) show(g);
  }

  // ---------- Drawing ----------

  let cell = 1; // whole device pixels
  let left = 0;

  function measure() {
    const wide = frame.querySelector<SVGElement>("[data-name=wide]")!;
    const tall = frame.querySelector<SVGElement>("[data-name=tall]")!;
    const id = wide.getBoundingClientRect().width > 0 ? "wide" : "tall";
    if (board !== BOARDS[id]) {
      // The window crossed the breakpoint, and the other board has a different shape. Each board has
      // its own 1729 launch, so that starts over; anything else goes back to rest.
      pause();
      launchNext ||= isTheLaunch && (mode === "run" || (mode === "settled" && calm.matches));
      board = BOARDS[id];
      name = nameState(board);
      blocks = nameBlocks(board);
      head = name.slice();
      spare = head.slice();
      view = head.slice();
      sightAt = [board.w >> 1, 6];
      if (mode !== "rest") rest();
    }

    const ratio = devicePixelRatio;
    document.documentElement.style.setProperty("--device-px", `${1 / ratio}px`);
    // The SVG decides where the name goes; the canvas copies it so they swap without a jump
    const outer = frame.getBoundingClientRect();
    const inner = (id === "wide" ? wide : tall).getBoundingClientRect();
    cell = Math.max(1, Math.round((inner.width * ratio) / board.w));
    left = Math.round(inner.left * ratio) - Math.round(outer.left * ratio);
    canvas.width = Math.round(outer.width * ratio);
    canvas.height = Math.round(outer.height * ratio);
    // Lay the canvas exactly over whole device pixels. This is a transform because layout sizes are
    // rounded to 1/64 px: on a 3x phone that is just enough for the browser to drop a row of cells.
    const snap = (edge: number) => (Math.round(edge * ratio) - edge * ratio) / ratio;
    canvas.style.transform =
      `translate(${snap(outer.left)}px, ${snap(outer.top)}px) scale(${1 / ratio})`;
    placeSight();
    if (mode !== "rest") draw();
  }

  function draw() {
    const { w, h } = board;
    const style = getComputedStyle(frame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // The board wraps around, so if there is room beside it, carry on past the edge with the cells
    // from the other side. Stop short of the name so no letter ever shows up twice.
    const spill = Math.min(Math.ceil(left / cell), board.lines[0].x - 1);
    ctx.fillStyle = style.getPropertyValue(mode === "arrive" ? "--cell" : "--cell-accent");
    for (let y = 0; y < h; y++) {
      for (let x = -spill; x < w + spill; x++) {
        if (view[y * w + wrap(x, w)]) ctx.fillRect(left + x * cell, y * cell, cell, cell);
      }
    }

    // Blocks of the name that are still intact keep their own colour
    ctx.fillStyle = style.getPropertyValue("--cell");
    for (const [x, y] of blocks) {
      const i = y * w + x;
      if (view[i] && view[i + 1] && view[i + w] && view[i + w + 1]) {
        ctx.fillRect(left + x * cell, y * cell, 2 * cell, 2 * cell);
      }
    }
  }

  // ---------- Status, buttons and clicks ----------

  function setMode(next: Mode) {
    mode = next;
    frame.dataset.mode = next;
    rewindButton.disabled = next === "rest" || next === "arrive";
    if (next === "rest" || next === "arrive") setStatus(`Resting · ${blocks.length} still-life blocks`);
    if (next === "run") setStatus(`Gen ${shown}`);
    if (next === "rewind") setStatus("Rewinding");
    if (next === "settled") {
      setStatus(`${shown < limit ? "Settled" : "Stopped"} at gen ${shown}`);
    }
  }

  function setStatus(text: string) {
    status.textContent = text;
  }

  /** For screen readers: only the events, not every generation. */
  function announce(text: string) {
    announcer.textContent = text;
  }

  sendButton.addEventListener("click", () => {
    if (mode === "rest") return launch();
    launchNext = true;
    if (mode !== "rewind") rewind();
  });

  rewindButton.addEventListener("click", () => {
    launchNext = false;
    rewind();
  });

  frame.addEventListener("click", (event) => {
    if (mode === "arrive") rest();
    const outer = frame.getBoundingClientRect();
    const [x, y] =
      event.target === sight
        ? sightAt
        : [
            Math.floor(((event.clientX - outer.left) * devicePixelRatio - left) / cell),
            Math.floor(((event.clientY - outer.top) * devicePixelRatio) / cell),
          ];
    const cells = aim(mode === "rest" ? name : view, x, y);
    if (!cells) return;
    launchNext = false;
    isTheLaunch = false;
    release(cells);
  });

  // The sight is a button that the arrow keys move over the board. Enter and Space click it, and the
  // listener above takes it from there.
  let sightAt: Cell = [board.w >> 1, 6]; // above the name

  function placeSight() {
    sight.style.left = `${(left + (sightAt[0] + 0.5) * cell) / devicePixelRatio}px`;
    sight.style.top = `${((sightAt[1] + 0.5) * cell) / devicePixelRatio}px`;
  }

  sight.addEventListener("keydown", (event) => {
    const arrow = ARROWS[event.key];
    if (!arrow || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault(); // or the page would scroll
    sightAt = [wrap(sightAt[0] + 3 * arrow[0], board.w), wrap(sightAt[1] + 3 * arrow[1], board.h)];
    placeSight();
  });

  /**
   * Picks a glider near (x, y) that is on course to hit something. Tries every clear spot close to
   * the click in all four directions, and prefers ones that are nearer and that hit sooner.
   */
  function aim(cells: Uint8Array, x: number, y: number): Cell[] | null {
    const { w, h } = board;
    const busy = (cx: number, cy: number) => {
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) if (cells[wrap(cy + j, h) * w + wrap(cx + i, w)]) return true;
      }
      return false;
    };

    let best: Cell[] | null = null;
    let bestScore = Infinity;
    for (let j = -9; j <= 9; j++) {
      for (let i = -9; i <= 9; i++) {
        const cx = wrap(x + i, w);
        const cy = y + j;
        if (cy < 1 || cy > h - 2 || busy(cx, cy)) continue;
        const detour = Math.hypot(i, j);
        for (const dx of [1, -1] as const) {
          for (const dy of [1, -1] as const) {
            let steps = 1;
            while (steps < 60 && !busy(cx + dx * steps, cy + dy * steps)) steps++;
            // Give it at least five diagonal steps in the open, so you can see what it is
            const score = 2 * detour + steps + (steps < 5 ? 20 : 0);
            if (score < bestScore) {
              bestScore = score;
              best = glider(cx - 1, cy - 1, dx, dy);
            }
          }
        }
      }
    }
    return best;
  }

  // ---------- Only work when someone can see it ----------

  new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting; // there can be several; the last is the newest
    if (onScreen) play();
    else pause();
  }).observe(frame);

  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  new ResizeObserver(measure).observe(frame);
  addEventListener("resize", measure); // the board can move without changing size

  // Zooming, or dragging the window to another screen, changes the size of a device pixel. The query
  // only matches the current ratio, so each change needs a new one.
  function watchRatio() {
    const query = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    const changed = () => {
      measure();
      watchRatio();
    };
    query.addEventListener("change", changed, { once: true });
  }
  watchRatio();

  // Reduced motion was switched on in the middle of something: skip to where it was going. Switching
  // it off needs nothing here, because advance() checks before every slice.
  calm.addEventListener("change", () => {
    if (!calm.matches) return;
    pause();
    clearTimeout(timer); // no automatic rewind either
    if (mode === "run") advance();
    else if (mode === "arrive" || mode === "rewind") rest();
  });

  // If a theme ever changes the colors of the cells, the canvas has to be repainted; the SVG looks
  // after itself
  const repaint = () => mode !== "rest" && draw();
  new MutationObserver(repaint).observe(document.documentElement, { attributeFilter: ["data-theme"] });

  // ---------- Arrive ----------

  measure();
  if (!calm.matches && isFirstVisit()) {
    history = [];
    let cells = seedState(board);
    for (let g = 0; g < ARRIVAL; g++) {
      history.push(pack(cells));
      step(cells, spare, board.w, board.h);
      cells = spare.slice();
    }
    clock = 0;
    setMode("arrive");
    show(0);
    play();
  }
}

const ARROWS: Record<string, Cell | undefined> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** True once per browser session. */
function isFirstVisit() {
  try {
    if (sessionStorage.getItem("arrived")) return false;
    sessionStorage.setItem("arrived", "1");
    return true;
  } catch {
    return false; // storage is blocked; skip the entrance instead of repeating it on every load
  }
}

function wrap(value: number, size: number) {
  return ((value % size) + size) % size;
}

function count(cells: Uint8Array) {
  let total = 0;
  for (const cell of cells) total += cell;
  return total;
}
