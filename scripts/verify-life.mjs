// Proves the claims the home page makes about its Game of Life boards. Runs before every build.
//
// The rules are written out a second time here, as naively as possible and without sharing any code
// with src/lib/life.mjs. Every generation is computed both ways and compared, so a bug in the fast
// version cannot vouch for itself.
import assert from "node:assert/strict";
import {
  ARRIVAL,
  BOARDS,
  TARGET,
  glider,
  nameBlocks,
  nameState,
  pack,
  same,
  seedState,
  step,
  unpack,
} from "../src/lib/life.mjs";

const count = (cells) => cells.reduce((sum, cell) => sum + cell, 0);

/** B3/S23 straight from the definition: look at all eight neighbours of every cell. */
function referenceStep(cells, w, h) {
  return cells.map((alive, i) => {
    const x = i % w;
    const y = (i - x) / w;
    let neighbours = 0;
    for (const dy of [-1, 0, 1]) {
      for (const dx of [-1, 0, 1]) {
        if (dx || dy) neighbours += cells[((y + dy + h) % h) * w + ((x + dx + w) % w)];
      }
    }
    return neighbours === 3 || (alive && neighbours === 2) ? 1 : 0;
  });
}

function advance(cells, { w, h }, label) {
  const next = new Uint8Array(cells.length);
  step(cells, next, w, h);
  assert(same(next, referenceStep(cells, w, h)), `${label}: the fast step disagrees with the rules`);
  return next;
}

for (const [id, board] of Object.entries(BOARDS)) {
  const { w, h } = board;
  const name = nameState(board);
  const blocks = nameBlocks(board).length;
  console.log(`\n${id} board, ${w}×${h}: ${board.lines.map((line) => line.text).join(" / ")}`);

  // 1. The name is a still life made of separate 2×2 blocks.
  assert.equal(blocks, 80);
  assert.equal(count(name), blocks * 4, `${id}: some blocks overlap`);
  assert(same(advance(name, board, `${id} rest`), name), `${id}: the name does not hold still`);
  console.log(`  ✓ at rest: ${blocks} blocks, ${count(name)} cells, step(name) = name`);

  // 2. The noise becomes the name after four generations, and not before.
  let cells = seedState(board);
  const populations = [count(cells)];
  for (let g = 1; g <= ARRIVAL; g++) {
    assert(!same(cells, name), `${id}: the name arrived early`);
    cells = advance(cells, board, `${id} arrival`);
    populations.push(count(cells));
  }
  assert(same(cells, name), `${id}: the noise does not become the name`);
  console.log(`  ✓ arrival: ${populations.join(" → ")} cells, exactly the name after ${ARRIVAL} steps`);

  // 3. The launch adds one real glider, well clear of the name.
  const start = name.slice();
  for (const [x, y] of board.launch) {
    assert(x >= 0 && x < w && y >= 0 && y < h && !start[y * w + x], `${id}: bad launch cell`);
    start[y * w + x] = 1;
  }
  const isGlider = [1, -1].some((dx) =>
    [1, -1].some((dy) =>
      [0, 1, 2, 3].some((age) => {
        const shape = (list) => {
          const left = Math.min(...list.map((c) => c[0]));
          const top = Math.min(...list.map((c) => c[1]));
          return list.map(([x, y]) => `${x - left},${y - top}`).sort().join(" ");
        };
        return shape(glider(0, 0, dx, dy, age)) === shape(board.launch);
      }),
    ),
  );
  assert(isGlider, `${id}: the launch is not a glider`);

  // 4. It settles at exactly generation 1,729. "Settles at g" means g is the first generation that
  // ever comes back. Every state is compared in full, so there is no hashing to be unlucky with.
  const seen = new Map();
  const nameCells = [...name.keys()].filter((i) => name[i]);
  let impact = -1;
  let peak = 0;
  let settled = -1;
  let period = 0;
  cells = start;
  for (let g = 0; settled < 0; g++) {
    assert(g <= TARGET + 100, `${id}: still not settled at generation ${g}`);
    const bits = pack(cells);
    const back = new Uint8Array(cells.length);
    unpack(bits, back);
    assert(same(back, cells), `${id}: history loses information at generation ${g}`);

    const key = Buffer.from(bits).toString("latin1");
    if (seen.has(key)) {
      settled = seen.get(key);
      period = g - settled;
      break;
    }
    seen.set(key, g);
    if (impact < 0 && nameCells.some((i) => !cells[i])) impact = g;
    peak = Math.max(peak, count(cells));
    cells = advance(cells, board, `${id} generation ${g}`);
  }
  assert.equal(settled, TARGET, `${id}: settles at ${settled}, not ${TARGET}`);
  assert.equal(period, 2, `${id}: settles into period ${period}, not 2`);
  const left = nameCells.filter((i) => cells[i]).length;
  console.log(`  ✓ launch: glider at ${JSON.stringify(board.launch)}`);
  console.log(`  ✓ settles at generation ${settled} with period ${period}`);
  console.log(
    `    first contact at gen ${impact}, peak ${peak} cells, ${count(cells)} at the end, ` +
      `${left} of the name's ${nameCells.length} cells still lit`,
  );
}

// 5. The glider helper really describes a glider, in all four directions.
for (const dx of [1, -1]) {
  for (const dy of [1, -1]) {
    const board = { w: 40, h: 40 };
    const draw = (age) => {
      const cells = new Uint8Array(1600);
      for (const [x, y] of glider(18, 18, dx, dy, age)) cells[y * 40 + x] = 1;
      return cells;
    };
    for (let age = 0; age < 40; age++) {
      assert(same(advance(draw(age), board, "glider"), draw(age + 1)), `glider ${dx},${dy} age ${age}`);
    }
  }
}
console.log("\n  ✓ gliders fly correctly in all four directions");
console.log("\nAll Game of Life checks passed.\n");
