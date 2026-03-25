const fs = require("fs");
const path = require("path");

function generateShape(numPoints = 200) {
  const points = [];
  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * 2 * Math.PI;
    const x = 16 * Math.pow(Math.sin(t), 3) * 10;
    const y =
      -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      ) * 10;
    points.push({ x, y });
  }
  return points;
}

function dft(points) {
  const N = points.length;
  const fourier = [];
  for (let k = 0; k < N; k++) {
    let re = 0;
    let im = 0;
    for (let n = 0; n < N; n++) {
      const phi = (2 * Math.PI * k * n) / N;
      const x = points[n].x;
      const y = points[n].y;
      // complex number multiplication: (x + iy) * (cos - isin) = (x*cos + y*sin) + i(y*cos - x*sin)
      re += x * Math.cos(phi) + y * Math.sin(phi);
      im += y * Math.cos(phi) - x * Math.sin(phi);
    }
    re = re / N;
    im = im / N;

    const freq = k;
    const amp = Math.sqrt(re * re + im * im);
    const phase = Math.atan2(im, re);
    fourier.push({ re, im, freq, amp, phase });
  }
  return fourier;
}

const shape = generateShape();
const fourierData = dft(shape);
fourierData.sort((a, b) => b.amp - a.amp);

const outDir = path.join(__dirname, "..", "public");
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

fs.writeFileSync(
  path.join(outDir, "portrait-data.json"),
  JSON.stringify(fourierData),
);
console.log(
  `Exported ${fourierData.length} epicycles to public/portrait-data.json (fallback JS generator)`,
);
