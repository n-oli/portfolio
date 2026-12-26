// Conway's Game of Life, and the two boards on the home page that spell NABIN OLI.
//
// This file is plain JavaScript on purpose. Three things import it: the Astro component (to draw
// the name as SVG at build time), the browser, and scripts/verify-life.mjs (to prove that it works).
//
// Nothing here is pinned or special-cased. The name is made of 2×2 blocks, the smallest pattern that
// never changes under the ordinary B3/S23 rules, so it simply sits there until something hits it.

/** @typedef {[x: number, y: number]} Cell */
/**
 * @typedef {object} Board
 * @property {number} w Width in cells. The board wraps around, so this is also its period.
 * @property {number} h Height in cells.
 * @property {{ text: string, x: number, y: number }[]} lines Where each line of the name starts.
 * @property {Cell[]} launch The glider that makes this board settle at generation 1,729.
 */

/** Every X becomes one 2×2 block on a 3-cell pitch. */
const FONT = {
  N: ["X.....X", "X.X...X", "X..X..X", "X...X.X", "X.....X"],
  A: [".XXX.", "X...X", "X.X.X", "X...X", "X...X"],
  B: ["X.XX.", "X...X", "X.XX.", "X...X", "X.XX."],
  I: ["X", "X", "X", "X", "X"],
  O: [".XXX.", "X...X", "X...X", "X...X", ".XXX."],
  L: ["X...", "X...", "X...", "X...", "X.XX"],
};

const PITCH = 3;
const LETTER_GAP = 2; // measured in blocks
const WORD_GAP = 6;

/**
 * For each letter, a patch of noise that turns into exactly that letter four generations later.
 * A SAT solver found them by running the rules backwards. Each one is 24 rows of bits in base 36,
 * starting one cell left of the letter and five cells above it.
 */
const SEEDS = {
  N: "216h5 2h0fc sxt8 19v9 u2pa xt41 1vzb6 re8g 1agrr 120oz 1xk16 1c3ep nx8y 1w7kz fqdi cyh4 15m49 eahi ibn 28srv 18nxu 1egb4 4qy 7u5c",
  A: "go9 1588 jeo swq rrt 496 lgb 71t k2g 26a co2 j6p 10xw 25a vwg 17g 15py l0 csi h3v jqb 16o 17hb c6",
  B: "is i0 48 bq ar u80 ta8 b81 3bm 18nf gd2 1335 98h 808 i6l 120m 1f7 634 zv8 sg4 mug 4jw juj za8",
  I: "b 0 5 6 b 0 d 0 5 8 b 3 e 1 4 5 a 2 c 0 a a 7 4",
  O: "w2t ff1 hnk 9nt hsk 14et 6ps 14k6 12se h0p 1cjm 5ub qvm 6im gv4 1m1 1cin 158m g8a qrz gls qz6 7sp ls",
  L: "zq yg 1w3 38w fl 1aq 58k 6 2 5 h k 3 j 2q 2q bg 8w 1p9 2o0 5g8 4zc 69 2ed",
};

/** How many generations the noise takes to become the name. */
export const ARRIVAL = 4;

/** The generation both launches settle at. 1729 = 1³ + 12³ = 9³ + 10³. */
export const TARGET = 1729;

/** @type {{ wide: Board, tall: Board }} */
export const BOARDS = {
  wide: {
    w: 228,
    h: 46,
    lines: [{ text: "NABIN OLI", x: 35, y: 16 }],
    launch: [[170, 10], [172, 10], [170, 11], [171, 11], [171, 12]],
  },
  tall: {
    w: 116,
    h: 64,
    lines: [
      { text: "NABIN", x: 9, y: 12 },
      { text: "OLI", x: 9, y: 38 },
    ],
    launch: [[9, 4], [10, 5], [11, 5], [9, 6], [10, 6]],
  },
};

/**
 * Calls back with each letter and the block column it starts at.
 * @param {string} text
 * @param {(letter: keyof typeof FONT, column: number) => void} visit
 */
function eachLetter(text, visit) {
  let column = 0;
  let gap = 0;
  for (const char of text) {
    if (char === " ") {
      gap = WORD_GAP;
      continue;
    }
    const letter = /** @type {keyof typeof FONT} */ (char);
    column += gap;
    visit(letter, column);
    column += FONT[letter][0].length;
    gap = LETTER_GAP;
  }
}

/** Top-left corner of every 2×2 block in the name. @param {Board} board @returns {Cell[]} */
export function nameBlocks(board) {
  /** @type {Cell[]} */
  const blocks = [];
  for (const line of board.lines) {
    eachLetter(line.text, (letter, column) => {
      FONT[letter].forEach((row, y) =>
        [...row].forEach((mark, x) => {
          if (mark === "X") blocks.push([line.x + (column + x) * PITCH, line.y + y * PITCH]);
        }),
      );
    });
  }
  return blocks;
}

/** The name at rest. @param {Board} board */
export function nameState(board) {
  const cells = new Uint8Array(board.w * board.h);
  for (const [x, y] of nameBlocks(board)) {
    const i = y * board.w + x;
    cells[i] = cells[i + 1] = cells[i + board.w] = cells[i + board.w + 1] = 1;
  }
  return cells;
}

/** The noise that becomes the name after ARRIVAL generations. @param {Board} board */
export function seedState(board) {
  const cells = new Uint8Array(board.w * board.h);
  for (const line of board.lines) {
    eachLetter(line.text, (letter, column) => {
      SEEDS[letter].split(" ").forEach((row, y) => {
        const bits = parseInt(row, 36);
        const start = (line.y - 5 + y) * board.w + line.x + column * PITCH - 1;
        for (let x = 0; bits >> x; x++) if ((bits >> x) & 1) cells[start + x] = 1;
      });
    });
  }
  return cells;
}

/**
 * One generation of B3/S23. Reads `cells`, writes `next`, and wraps around at every edge.
 * @param {Uint8Array} cells
 * @param {Uint8Array} next
 * @param {number} w
 * @param {number} h
 */
export function step(cells, next, w, h) {
  for (let y = 0; y < h; y++) {
    const up = ((y + h - 1) % h) * w;
    const mid = y * w;
    const down = ((y + 1) % h) * w;
    // Slide a three-column window along the row, so each column is only summed once.
    let left = cells[up + w - 1] + cells[mid + w - 1] + cells[down + w - 1];
    let here = cells[up] + cells[mid] + cells[down];
    for (let x = 0; x < w; x++) {
      const r = x + 1 === w ? 0 : x + 1;
      const right = cells[up + r] + cells[mid + r] + cells[down + r];
      const n = left + here + right - cells[mid + x];
      next[mid + x] = n === 3 || (n === 2 && cells[mid + x] === 1) ? 1 : 0;
      left = here;
      here = right;
    }
  }
}

/** Packs a board into one bit per cell, so the full history of a run fits in about 2 MB. @param {Uint8Array} cells */
export function pack(cells) {
  const bits = new Uint8Array((cells.length + 7) >> 3);
  for (let i = 0; i < cells.length; i++) if (cells[i]) bits[i >> 3] |= 1 << (i & 7);
  return bits;
}

/** @param {Uint8Array} bits @param {Uint8Array} cells */
export function unpack(bits, cells) {
  for (let i = 0; i < cells.length; i++) cells[i] = (bits[i >> 3] >> (i & 7)) & 1;
}

/** @param {Uint8Array} a @param {Uint8Array} b */
export function same(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** The four frames of a glider heading down and to the right. */
const GLIDER = /** @type {Cell[][]} */ ([
  [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [2, 0], [1, 1], [2, 1], [1, 2]],
  [[2, 0], [0, 1], [2, 1], [1, 2], [2, 2]],
  [[0, 0], [1, 1], [2, 1], [0, 2], [1, 2]],
]);

/**
 * How far the 3×3 box around the glider has moved in each frame: the shape above is drawn inside
 * its own bounding box, and that box shifts one cell along or down partway through each cycle.
 */
const DRIFT = /** @type {Cell[]} */ ([[0, 0], [0, 1], [0, 1], [1, 1]]);

/**
 * The five cells of a glider `age` generations after it started with its box at (x, y).
 * @param {number} x
 * @param {number} y
 * @param {1 | -1} dx which way it travels
 * @param {1 | -1} dy
 * @param {number} [age]
 * @returns {Cell[]}
 */
export function glider(x, y, dx, dy, age = 0) {
  const phase = age & 3;
  const moved = age >> 2;
  return GLIDER[phase].map(([cx, cy]) => {
    const px = moved + DRIFT[phase][0] + cx;
    const py = moved + DRIFT[phase][1] + cy;
    return [x + (dx > 0 ? px : 2 - px), y + (dy > 0 ? py : 2 - py)];
  });
}

/** An SVG path with one square per block. @param {Cell[]} blocks */
export function blocksPath(blocks) {
  return blocks.map(([x, y]) => `M${x} ${y}h2v2h-2z`).join("");
}
