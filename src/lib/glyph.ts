// Every post, project and page gets its own Lissajous curve, computed from its name.
// x = sin(a·t + δ), y = sin(b·t), where a, b and δ come from a hash of the name.

function hash(text: string): number {
  let h = 2166136261;
  for (const char of text) {
    h ^= char.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const RATIOS = [
  [1, 2], [2, 3], [3, 4], [3, 2], [5, 4], [1, 3],
  [2, 5], [3, 5], [4, 5], [5, 6], [1, 4], [5, 2],
];

// Returns an SVG path that fits inside a viewBox of "-110 -110 220 220".
export function lissajous(seed: string, samples = 420): string {
  const h = hash(seed);
  const [a, b] = RATIOS[h % RATIOS.length];
  // The odd 0.37 keeps δ away from the values where the curve collapses into a single arc
  const delta = ((((h >>> 8) % 8) + 0.37) * Math.PI) / 8;

  let d = "";
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = Math.sin(a * t + delta) * 100;
    const y = Math.sin(b * t) * 100;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function readingTime(text: string | undefined): string {
  const words = (text ?? "").trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}
