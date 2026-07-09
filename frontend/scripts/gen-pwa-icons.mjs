// Generates PWA + notification icons into public/. Run: node scripts/gen-pwa-icons.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../public');
mkdirSync(OUT, { recursive: true });

// Classic Material heart path in a 24×24 grid.
const HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

const star = (cx, cy, r, o) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" opacity="${o}"/>`;

// Full-color app icon. `bleed` = true fills the whole square (maskable); else
// rounded corners for the "any" purpose.
const colorSvg = ({ size = 512, bleed = false, heartScale = 11 } = {}) => {
  const r = bleed ? 0 : size * 0.22;
  const c = size / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4c9d8"/>
      <stop offset="0.5" stop-color="#e3d9f0"/>
      <stop offset="1" stop-color="#c9e0f4"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="url(#g)"/>
  ${star(size * 0.2, size * 0.22, size * 0.012, 0.8)}
  ${star(size * 0.8, size * 0.28, size * 0.016, 0.7)}
  ${star(size * 0.74, size * 0.76, size * 0.01, 0.8)}
  ${star(size * 0.26, size * 0.78, size * 0.014, 0.6)}
  <g transform="translate(${c}, ${c * 1.04}) scale(${(size / 512) * heartScale}) translate(-12, -12)">
    <path d="${HEART}" fill="#ffffff"/>
  </g>
</svg>`;
};

// Monochrome badge (Android tints it): white heart on transparent.
const badgeSvg = (size = 96) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <g transform="translate(${size / 2}, ${size / 2}) scale(${(size / 24) * 0.82}) translate(-12, -12)">
    <path d="${HEART}" fill="#ffffff"/>
  </g>
</svg>`;

const render = async (svg, size, name) => {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(resolve(OUT, name));
  console.log('✓', name);
};

const run = async () => {
  const color = colorSvg({ size: 512, bleed: false });
  const maskable = colorSvg({ size: 512, bleed: true, heartScale: 9 });

  await render(color, 192, 'pwa-192x192.png');
  await render(color, 512, 'pwa-512x512.png');
  await render(color, 180, 'apple-touch-icon.png');
  await render(color, 32, 'favicon-32x32.png');
  await render(maskable, 192, 'maskable-192x192.png');
  await render(maskable, 512, 'maskable-512x512.png');
  await render(badgeSvg(96), 96, 'badge-96x96.png');
  await render(badgeSvg(96), 72, 'badge-72x72.png');
  console.log('Done → public/');
};

run();
