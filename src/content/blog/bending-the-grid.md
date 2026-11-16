---
title: "How the grid on my home page bends"
summary: "One formula, a rubber sheet, and the reason the pull has to stay below one."
date: 2026-11-14
tags: ["math", "canvas", "physics"]
---

The grid on the [home page](/) bends towards your cursor, towards the two bodies drifting around it, and towards the buttons. There is no physics engine behind it. It is one formula applied to every point on every line, sixty times a second.

## The formula

Take a grid point $p$ and a mass sitting at $m$. I move the point towards the mass:

$$
p' = p + s\,\frac{\varepsilon^2}{\lVert m - p\rVert^2 + \varepsilon^2}\,(m - p)
$$

Here $s$ is the strength of the mass and $\varepsilon$ sets how wide its influence is. The fraction is $1$ right at the mass and falls off like $1/r^2$ far away, so distant lines barely notice. With several masses I add up the pulls.

In code it is about as short as the maths:

```ts
function warp(px: number, py: number, list: Mass[]) {
  let x = px;
  let y = py;
  for (const m of list) {
    const dx = m.x - px;
    const dy = m.y - py;
    const pull = (m.s * SOFT) / (dx * dx + dy * dy + SOFT);
    x += dx * pull;
    y += dy * pull;
  }
  point[0] = x;
  point[1] = y;
}
```

`SOFT` is $\varepsilon^2$. Without it the pull would blow up as a point gets close to a mass, and the grid would tear.

## Why the strength stays below one

Look along a straight line through the mass. A point at distance $r$ ends up at distance

$$
r' = r\left(1 - \frac{s\,\varepsilon^2}{r^2 + \varepsilon^2}\right).
$$

For the grid to stay a grid, points that start further out must stay further out, so $r'$ has to increase with $r$. Its slope at the centre is

$$
\left.\frac{dr'}{dr}\right|_{r=0} = 1 - s,
$$

which is positive only when $s < 1$. At $s = 1$ every nearby point collapses onto the mass. Past that, the sheet folds through itself and the lines cross. So every mass on the page has a strength below one. The cursor gets $0.8$, which is as dramatic as it can be while staying honest.

## What it is not

This is a rubber-sheet cartoon and not general relativity. The well-known funnel picture of a black hole is Flamm's paraboloid,

$$
w(r) = 2\sqrt{r_s\,(r - r_s)},
$$

which describes how space is curved outside a mass with Schwarzschild radius $r_s$. My formula has nothing to do with it beyond looking the part. It was chosen because it is cheap, smooth, and never divides by zero.

If you want to drop your own masses and watch them fight over the grid, there is a bigger version in the [lab](/lab).
