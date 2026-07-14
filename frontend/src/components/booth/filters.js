// CSS filters: applied live on the <video> preview for free, then burned into
// pixels via canvas ctx.filter so the export matches exactly.
export const FILTERS = [
  { key: "original", label: "Original", css: "none" },
  { key: "bw", label: "B & W", css: "grayscale(1) contrast(1.05)" },
  { key: "vintage", label: "Vintage", css: "sepia(0.35) contrast(1.05) saturate(0.85)" },
  { key: "warm", label: "Warm", css: "sepia(0.25) saturate(1.3) hue-rotate(-10deg)" },
  { key: "cool", label: "Cool", css: "saturate(1.1) hue-rotate(12deg) brightness(1.02)" },
  // { key: 'dreamy', label: 'Dreamy', css: 'brightness(1.1) saturate(1.15) contrast(0.92)' },
  { key: "sepia", label: "Sepia", css: "sepia(0.8)" },
  // {
  //   key: "softContrast",
  //   label: "Soft",
  //   css: "contrast(0.88) brightness(1.06) saturate(0.95)",
  // },
  { key: "highContrast", label: "Punchy", css: "contrast(1.35) saturate(1.1)" },
  // { key: "film", label: "Film", css: "contrast(1.1) saturate(0.8) sepia(0.15)" },
  { key: "retro", label: "Retro", css: "sepia(0.4) hue-rotate(-20deg) saturate(1.2)" },
  {
    key: "pink",
    label: "Pink",
    css: "hue-rotate(-15deg) saturate(1.25) brightness(1.05)",
  },
  // { key: 'blue', label: 'Blue', css: 'hue-rotate(15deg) saturate(1.1) brightness(0.98)' },
  {
    key: "polaroid",
    label: "Polaroid",
    css: "contrast(1.1) brightness(1.05) saturate(1.1) sepia(0.2) hue-rotate(-5deg) saturate(1.2)",
  },
  // { key: "moody", label: "Moody", css: "brightness(0.85) contrast(1.2) saturate(0.75)" },
];

export const filterCss = (key) => FILTERS.find((f) => f.key === key)?.css || 'none';

// Burn a CSS filter into an image (returns a new data URL).
export const applyFilterToDataUrl = (dataUrl, filterKey) =>
  new Promise((resolve) => {
    const css = filterCss(filterKey);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.filter = css === 'none' ? 'none' : css;
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
