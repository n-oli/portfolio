---
title: "The Architecture of Conway's Game of Life in WebGL"
description: "Exploring the computational aesthetics of cellular automata and how we can render them efficiently in the browser."
publishDate: 2026-03-18
tags: ["cellular-automata", "p5js", "creative-coding"]
---

# Introduction

Cellular automata offer a fascinating glimpse into how complex, seemingly organic behavior can emerge from a set of simple, deterministic rules. The most famous example, Conway's Game of Life, requires only four fundamental rules governing birth and survival.

In this first post, I want to explore how I implemented the background animation for this portfolio.

## The Rules

For a space that is populated:

1. Each cell with one or no neighbors dies, as if by solitude.
2. Each cell with four or more neighbors dies, as if by overpopulation.
3. Each cell with two or three neighbors survives.

For a space that is empty or unpopulated:

1. Each cell with three neighbors becomes populated.

## Technical Implementation

Instead of rendering this to the DOM using standard HTML elements—which would quickly bog down the browser due to the sheer number of nodes—I opted to use an HTML5 `<canvas>` via `p5.js`.

By storing the grid state in a 2D integer array and computing neighbor counts in an optimized loop, we achieve a consistent 10 frames per second. This intentionally slow frame rate creates a subtle, breathing aesthetic for the background.

```typescript
function countNeighbors(grid: number[][], x: number, y: number) {
  let sum = 0;
  for (let i = -1; i < 2; i++) {
    for (let j = -1; j < 2; j++) {
      let col = (x + i + cols) % cols;
      let row = (y + j + rows) % rows;
      sum += grid[col][row];
    }
  }
  sum -= grid[x][y];
  return sum;
}
```

## Wrapping edges

Notice the modulo operator `%` in the `col` and `row` calculation? This ensures the grid wraps around its edges. The grid topology is technically a torus. This prevents the simulation from simply hitting the wall and dying out, ensuring a continuous flow of gliders and blinkers.
