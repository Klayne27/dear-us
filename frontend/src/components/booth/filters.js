// CSS filters: applied live on the <video> preview for free, then burned into
// pixels via canvas ctx.filter so the export matches exactly.
export const FILTERS = [
  { key: "original", label: "Original", css: "none" },
  { key: "bw", label: "B & W", css: "grayscale(1) contrast(1.05)" },
  { key: "vintage", label: "Vintage", css: "sepia(0.35) contrast(1.05) saturate(0.85)" },
  { key: "warm", label: "Warm", css: "sepia(0.25) saturate(1.3) hue-rotate(-10deg)" },
  { key: "cool", label: "Cool", css: "saturate(1.1) hue-rotate(12deg) brightness(1.02)" },
  { key: "sepia", label: "Sepia", css: "sepia(0.8)" },
  { key: "highContrast", label: "Punchy", css: "contrast(1.35) saturate(1.1)" },
  { key: "retro", label: "Retro", css: "sepia(0.4) hue-rotate(-20deg) saturate(1.2)" },
  {
    key: "pink",
    label: "Pink",
    css: "hue-rotate(-15deg) saturate(1.25) brightness(1.05)",
  },
  {
    key: "polaroid",
    label: "Polaroid",
    css: "contrast(1.1) brightness(1.05) saturate(1.1) sepia(0.2) hue-rotate(-5deg) saturate(1.2)",
  },
];

export const filterCss = (key) => FILTERS.find((f) => f.key === key)?.css || 'none';

// --- iOS fallback -----------------------------------------------------------
// Canvas `ctx.filter` is unsupported on iOS Safari < 17, so burning a filter
// there silently produces an unfiltered image. Detect that and, when missing,
// replay the same CSS filter functions with per-pixel color math instead.

let ctxFilterSupport;
const supportsCtxFilter = () => {
  if (ctxFilterSupport === undefined) {
    try {
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.filter = 'grayscale(1)';
      ctxFilterSupport = ctx.filter === 'grayscale(1)';
    } catch {
      ctxFilterSupport = false;
    }
  }
  return ctxFilterSupport;
};

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const mat = (m) => (r, g, b) => [
  m[0] * r + m[1] * g + m[2] * b,
  m[3] * r + m[4] * g + m[5] * b,
  m[6] * r + m[7] * g + m[8] * b,
];
// Standard SVG feColorMatrix coefficients for each CSS filter function.
const grayscale = (a) => { const v = 1 - a; return mat([
  0.2126 + 0.7874 * v, 0.7152 - 0.7152 * v, 0.0722 - 0.0722 * v,
  0.2126 - 0.2126 * v, 0.7152 + 0.2848 * v, 0.0722 - 0.0722 * v,
  0.2126 - 0.2126 * v, 0.7152 - 0.7152 * v, 0.0722 + 0.9278 * v,
]); };
const sepia = (a) => { const v = 1 - a; return mat([
  0.393 + 0.607 * v, 0.769 - 0.769 * v, 0.189 - 0.189 * v,
  0.349 - 0.349 * v, 0.686 + 0.314 * v, 0.168 - 0.168 * v,
  0.272 - 0.272 * v, 0.534 - 0.534 * v, 0.131 + 0.869 * v,
]); };
const saturate = (s) => mat([
  0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
  0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
  0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
]);
const hueRotate = (deg) => {
  const a = (deg * Math.PI) / 180; const c = Math.cos(a); const s = Math.sin(a);
  return mat([
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ]);
};

const buildOps = (css) => {
  const ops = [];
  const re = /([\w-]+)\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(css))) {
    const n = parseFloat(m[2]); // parseFloat strips the "deg"/unit suffix
    switch (m[1]) {
      case 'grayscale': ops.push(grayscale(n)); break;
      case 'sepia': ops.push(sepia(n)); break;
      case 'saturate': ops.push(saturate(n)); break;
      case 'hue-rotate': ops.push(hueRotate(n)); break;
      case 'brightness': ops.push((r, g, b) => [r * n, g * n, b * n]); break;
      case 'contrast': ops.push((r, g, b) => [(r - 127.5) * n + 127.5, (g - 127.5) * n + 127.5, (b - 127.5) * n + 127.5]); break;
      default:
        // Keep the FILTERS array 1:1 with the manual path: any filter function
        // added here without a handler above would silently no-op on iOS.
        if (import.meta.env?.DEV) {
          // eslint-disable-next-line no-console
          console.warn(`[booth filters] no iOS handler for "${m[1]}()" — add one in buildOps or it won't apply on older iOS Safari`);
        }
        break;
    }
  }
  return ops;
};

const applyManualFilter = (ctx, w, h, css) => {
  const ops = buildOps(css);
  if (!ops.length) return;
  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]; let g = d[i + 1]; let b = d[i + 2];
    for (let k = 0; k < ops.length; k += 1) {
      const out = ops[k](r, g, b);
      r = out[0]; g = out[1]; b = out[2];
    }
    d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b);
  }
  ctx.putImageData(image, 0, 0);
};

// Burn a CSS filter into an image (returns a new data URL).
export const applyFilterToDataUrl = (dataUrl, filterKey) =>
  new Promise((resolve) => {
    const css = filterCss(filterKey);
    if (css === 'none') { resolve(dataUrl); return; }
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (supportsCtxFilter()) {
        ctx.filter = css;
        ctx.drawImage(img, 0, 0);
      } else {
        // iOS Safari: draw first, then transform pixels by hand.
        ctx.drawImage(img, 0, 0);
        applyManualFilter(ctx, canvas.width, canvas.height, css);
      }
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
