// Finds gliders that make a board settle at exactly generation 1,729.
//
//   node scripts/search-1729.mjs wide
//   node scripts/search-1729.mjs tall
//
// You only need this if the font, the spacing or the board size in src/lib/life.mjs changes.
// Copy the `launch` of whichever run you like into BOARDS, then run `npm run verify`.
//
// How it works: a glider flies along a fixed diagonal, so starting it k generations later along the
// same line makes everything after it happen k generations sooner. So we run every diagonal once,
// and any run that settles a little after 1,729 can be shifted to land on it.
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { BOARDS, TARGET, glider, nameBlocks, nameState, same, step } from "../src/lib/life.mjs";

const SLACK = 80; // the furthest a launch can be shifted

/** Letter-by-letter boxes, so we can report how much of the name a run destroys. */
function letterCells(board) {
  const blocks = nameBlocks(board);
  const groups = [];
  for (const line of board.lines) {
    const row = blocks.filter(([, y]) => y >= line.y && y < line.y + 14).sort((a, b) => a[0] - b[0]);
    let last = -Infinity;
    for (const block of row) {
      if (block[0] - last > 6) groups.push([]);
      groups.at(-1).push(block[1] * board.w + block[0]);
      last = block[0];
    }
  }
  return groups;
}

function run(board, name, letters, cells) {
  const { w, h } = board;
  let now = name.slice();
  let next = new Uint8Array(w * h);
  let before = new Uint8Array(w * h); // two generations ago
  for (const [x, y] of cells) now[((y + h) % h) * w + ((x + w) % w)] = 1;

  let impact = -1;
  const hits = letters.map(() => -1);
  let last = new Uint8Array(w * h);
  for (let g = 0; g <= TARGET + SLACK + 2; g++) {
    if (g >= 2 && same(now, before)) {
      if (same(now, last)) return null; // period 1
      const left = name.reduce((n, on, i) => n + (on & now[i]), 0);
      return { settle: g - 2, impact, hits, left, population: now.reduce((a, b) => a + b, 0) };
    }
    letters.forEach((group, i) => {
      if (hits[i] < 0 && group.some((c) => !now[c])) hits[i] = g;
    });
    if (impact < 0 && hits.some((hit) => hit >= 0)) impact = g;
    before.set(last);
    last.set(now);
    step(now, next, w, h);
    [now, next] = [next, now];
  }
  return null;
}

if (isMainThread) {
  const board = structuredClone(BOARDS[process.argv[2] ?? "wide"]);
  const lanes = [];
  for (const dx of [1, -1]) for (const dy of [1, -1]) for (let x = 0; x < board.w; x++) lanes.push([x, dx, dy]);
  const count = os.availableParallelism();
  let open = count;
  const found = [];
  for (let i = 0; i < count; i++) {
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { board, lanes: lanes.filter((_, j) => j % count === i) },
    });
    worker.on("message", (hit) => found.push(hit));
    worker.on("exit", () => {
      if (--open) return;
      found.sort((a, b) => a.left - b.left);
      console.log(`${lanes.length} diagonals tried, ${found.length} launches settle at ${TARGET}`);
      for (const hit of found) console.log(JSON.stringify(hit));
    });
  }
} else {
  const { board, lanes } = workerData;
  const name = nameState(board);
  const letters = letterCells(board);
  for (const [x, dx, dy] of lanes) {
    const y = dy > 0 ? 0 : board.h - 3;
    const first = run(board, name, letters, glider(x, y, dx, dy));
    if (!first) continue;
    const shift = first.settle - TARGET;
    const delay = first.impact - shift; // generations of visible approach
    if (shift < 0 || delay < 16) continue;
    const launch = glider(x, y, dx, dy, shift).map(([cx, cy]) => [(cx + board.w) % board.w, (cy + board.h) % board.h]);
    const check = run(board, name, letters, launch);
    if (check?.settle === TARGET) parentPort.postMessage({ ...check, launch });
  }
}
