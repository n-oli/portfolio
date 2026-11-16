---
title: "The Game of Life lives on a doughnut"
summary: "Four rules, two arrays, and one modulo that changes the shape of the universe."
date: 2026-11-10
tags: ["cellular-automata", "canvas"]
---

Conway's Game of Life is the standard example of complicated behaviour coming out of simple rules. Each cell on a grid is alive or dead, and at every tick it looks at its eight neighbours:

1. A live cell with fewer than two live neighbours dies.
2. A live cell with two or three live neighbours survives.
3. A live cell with more than three live neighbours dies.
4. A dead cell with exactly three live neighbours comes alive.

That is the whole thing. Gliders, oscillators, guns that fire gliders forever, and even working computers all come out of those four lines. You can play with it in the [lab](/lab#life).

## Two arrays

Every cell has to update at the same instant, based on the board as it was. If you update in place, cells you have already changed leak into their neighbours' counts and you get a different, wrong automaton.

So the version on this site keeps two flat arrays: `cells` for the current generation and `next` for the one being computed. After each step they swap.

```ts
next[mid + x] = n === 3 || (n === 2 && cells[mid + x] === 1) ? 1 : 0;
```

All four rules collapse into that one line: a cell is alive next turn if it has exactly three neighbours, or if it has two and was already alive.

## The edge of the world

A finite board has edges, and edges are a problem. A glider that reaches a wall crashes into it and leaves debris.

The fix is one modulo:

```ts
const l = (x + cols - 1) % cols;
const r = (x + 1) % cols;
```

The left neighbour of the first column is the last column, and the same goes for top and bottom. Glue the left edge of a sheet of paper to the right edge and you have a cylinder. Glue the top of the cylinder to the bottom and you have a torus. The board in the lab has no walls because it is, topologically, a doughnut. A glider that leaves on the right comes back on the left, forever.

It is my favourite kind of trick: a single character of arithmetic that quietly changes the shape of space.
