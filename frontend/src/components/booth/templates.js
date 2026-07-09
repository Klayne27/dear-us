// Strip templates. All coordinates are in "logical units" for a 1-column
// strip of width 400; the editor scales to fit and exports at high pixelRatio.
// stickers: pre-placed emoji decorations (still movable in the editor).
// Fractions (fx/fy) position stickers relative to strip width/height.

export const STRIP_W = 400;

export const TEMPLATES = {
  classicWhite: {
    label: 'Classic White',
    bg: '#ffffff',
    frame: '#ffffff',
    text: '#3a2e39',
    accent: '#e8a1bd',
    font: 'Quicksand',
    brandFont: 'Playfair Display',
    brand: 'OUR UNIVERSE',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 6,
    radius: 4,
    shadow: true,
    stickers: [],
  },
  classicBlack: {
    label: 'Classic Black',
    bg: '#17131c',
    frame: '#17131c',
    text: '#f3e9f0',
    accent: '#e8a1bd',
    font: 'Quicksand',
    brandFont: 'Playfair Display',
    brand: 'OUR UNIVERSE',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 6,
    radius: 4,
    shadow: false,
    stickers: [],
  },
  pinkHearts: {
    label: 'Pink Hearts',
    bg: '#fbdce8',
    frame: '#ffffff',
    text: '#b34a72',
    accent: '#e8a1bd',
    font: 'Quicksand',
    brandFont: 'Caveat',
    brand: 'love you more',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 8,
    radius: 10,
    shadow: true,
    stickers: [
      { emoji: '💗', fx: 0.06, fy: 0.015, size: 26, rotation: -15 },
      { emoji: '💕', fx: 0.86, fy: 0.24, size: 24, rotation: 12 },
      { emoji: '💘', fx: 0.05, fy: 0.52, size: 22, rotation: -8 },
      { emoji: '💞', fx: 0.87, fy: 0.75, size: 24, rotation: 10 },
    ],
  },
  minimal: {
    label: 'Minimal',
    bg: '#f7f5f2',
    frame: '#f7f5f2',
    text: '#6b6560',
    accent: '#a1c2e8',
    font: 'Quicksand',
    brandFont: 'Quicksand',
    brand: 'us.',
    dateFormat: 'MM.dd.yyyy',
    photoBorder: 0,
    radius: 0,
    shadow: false,
    stickers: [],
  },
  kawaii: {
    label: 'Kawaii',
    bg: '#fff0f6',
    frame: '#ffffff',
    text: '#d6679c',
    accent: '#f4a8c1',
    font: 'Quicksand',
    brandFont: 'Caveat',
    brand: 'kawaii us ✿',
    dateFormat: 'MMM d',
    photoBorder: 8,
    radius: 16,
    shadow: true,
    stickers: [
      { emoji: '🌸', fx: 0.06, fy: 0.01, size: 26, rotation: 0 },
      { emoji: '🎀', fx: 0.86, fy: 0.015, size: 26, rotation: 15 },
      { emoji: '🧸', fx: 0.06, fy: 0.5, size: 24, rotation: -10 },
      { emoji: '⭐', fx: 0.88, fy: 0.52, size: 20, rotation: 0 },
      { emoji: '🍓', fx: 0.08, fy: 0.76, size: 22, rotation: 8 },
    ],
  },
  vintage: {
    label: 'Vintage',
    bg: '#efe3cf',
    frame: '#fdf9f0',
    text: '#6f5b3e',
    accent: '#b08d57',
    font: 'Playfair Display',
    brandFont: 'Playfair Display',
    brand: 'memories',
    dateFormat: "MMMM d, yyyy",
    photoBorder: 10,
    radius: 2,
    shadow: true,
    stickers: [{ emoji: '📻', fx: 0.85, fy: 0.012, size: 22, rotation: 8 }],
  },
  polaroid: {
    label: 'Polaroid',
    bg: '#fdfdfb',
    frame: '#ffffff',
    text: '#3a2e39',
    accent: '#3a2e39',
    font: 'Caveat',
    brandFont: 'Caveat',
    brand: 'shake it like a polaroid',
    dateFormat: 'MM/dd/yy',
    photoBorder: 12,
    radius: 2,
    shadow: true,
    stickers: [],
  },
  scrapbook: {
    label: 'Scrapbook',
    bg: '#f6e8d8',
    frame: '#fffdf8',
    text: '#7a5c44',
    accent: '#d67d9b',
    font: 'Caveat',
    brandFont: 'Caveat',
    brand: 'our little scrapbook',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 9,
    radius: 6,
    shadow: true,
    stickers: [
      { emoji: '📎', fx: 0.08, fy: 0.008, size: 26, rotation: -25 },
      { emoji: '🩹', fx: 0.84, fy: 0.26, size: 24, rotation: 40 },
      { emoji: '✂️', fx: 0.07, fy: 0.53, size: 22, rotation: -10 },
      { emoji: '🖇️', fx: 0.86, fy: 0.77, size: 24, rotation: 20 },
    ],
  },
  wedding: {
    label: 'Wedding',
    bg: '#fbf8f3',
    frame: '#ffffff',
    text: '#8b7d6b',
    accent: '#cbb897',
    font: 'Playfair Display',
    brandFont: 'Playfair Display',
    brand: 'always & forever',
    dateFormat: 'MMMM d, yyyy',
    photoBorder: 8,
    radius: 6,
    shadow: true,
    stickers: [
      { emoji: '🤍', fx: 0.07, fy: 0.012, size: 22, rotation: 0 },
      { emoji: '🕊️', fx: 0.85, fy: 0.012, size: 24, rotation: 0 },
      { emoji: '💍', fx: 0.87, fy: 0.51, size: 22, rotation: 0 },
    ],
  },
  anniversary: {
    label: 'Anniversary',
    bg: '#f3e3ea',
    frame: '#fffafd',
    text: '#9c5b78',
    accent: '#d67d9b',
    font: 'Playfair Display',
    brandFont: 'Caveat',
    brand: 'another year of us',
    dateFormat: 'MMMM d, yyyy',
    photoBorder: 8,
    radius: 8,
    shadow: true,
    stickers: [
      { emoji: '🥂', fx: 0.85, fy: 0.012, size: 24, rotation: 10 },
      { emoji: '🌹', fx: 0.06, fy: 0.26, size: 22, rotation: -12 },
      { emoji: '💝', fx: 0.86, fy: 0.76, size: 24, rotation: 8 },
    ],
  },
  birthday: {
    label: 'Birthday',
    bg: '#fff4d6',
    frame: '#ffffff',
    text: '#b8742c',
    accent: '#f6c667',
    font: 'Quicksand',
    brandFont: 'Caveat',
    brand: 'happy birthday!',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 8,
    radius: 12,
    shadow: true,
    stickers: [
      { emoji: '🎂', fx: 0.06, fy: 0.012, size: 26, rotation: -8 },
      { emoji: '🎈', fx: 0.87, fy: 0.012, size: 26, rotation: 10 },
      { emoji: '🎉', fx: 0.06, fy: 0.51, size: 24, rotation: -15 },
      { emoji: '🎁', fx: 0.87, fy: 0.76, size: 24, rotation: 12 },
    ],
  },
  neon: {
    label: 'Neon',
    bg: '#140b26',
    frame: '#ff5fd2',
    text: '#7df9ff',
    accent: '#ff5fd2',
    font: 'Quicksand',
    brandFont: 'Quicksand',
    brand: 'GLOW WITH ME',
    dateFormat: 'MM.dd.yyyy',
    photoBorder: 4,
    radius: 10,
    shadow: false,
    stickers: [
      { emoji: '⚡', fx: 0.07, fy: 0.012, size: 24, rotation: -10 },
      { emoji: '💜', fx: 0.87, fy: 0.51, size: 22, rotation: 0 },
    ],
  },
  cyberpunk: {
    label: 'Cyberpunk',
    bg: '#0b0f1a',
    frame: '#00f0ff',
    text: '#f7f01d',
    accent: '#ff2079',
    font: 'Quicksand',
    brandFont: 'Quicksand',
    brand: '>> US.EXE',
    dateFormat: 'yyyy.MM.dd',
    photoBorder: 3,
    radius: 0,
    shadow: false,
    stickers: [
      { emoji: '🤖', fx: 0.86, fy: 0.012, size: 24, rotation: 0 },
      { emoji: '👾', fx: 0.06, fy: 0.76, size: 22, rotation: -10 },
    ],
  },
  darkMode: {
    label: 'Dark Mode',
    bg: '#1a1621',
    frame: '#241f2b',
    text: '#f3e9f0',
    accent: '#c9b6e4',
    font: 'Quicksand',
    brandFont: 'Playfair Display',
    brand: 'our universe',
    dateFormat: 'MMM d, yyyy',
    photoBorder: 6,
    radius: 12,
    shadow: false,
    stickers: [
      { emoji: '🌙', fx: 0.86, fy: 0.012, size: 24, rotation: 0 },
      { emoji: '✨', fx: 0.07, fy: 0.51, size: 20, rotation: 0 },
    ],
  },
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATES);

// Emoji available in the sticker picker.
export const STICKER_SET = [
  '💗', '💕', '💘', '💞', '🤍', '💛', '🌸', '🎀', '🧸', '⭐', '✨', '🌙',
  '🍓', '🌹', '🕊️', '💍', '🥂', '🎂', '🎈', '🎉', '🎁', '📎', '✂️', '🖇️',
  '⚡', '👾', '🤖', '😻', '🫶', '💋', '🌈', '🦋',
];

// Layout math shared by the editor and export. columns = 1 (solo) or 2 (shared).
export const stripLayout = ({ columns = 1, photosPerColumn = 4, photoBorder = 6 }) => {
  const margin = 22;
  const gap = 14;
  const colW = STRIP_W - margin * 2;
  const photoW = columns === 1 ? colW : (colW - gap) / 2;
  const photoH = Math.round(photoW * 0.75);
  const headerH = 16;
  const brandH = 108;
  const H = margin + headerH + photosPerColumn * (photoH + gap) + brandH;
  const slots = [];
  for (let row = 0; row < photosPerColumn; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      slots.push({
        x: margin + col * (photoW + gap),
        y: margin + headerH + row * (photoH + gap),
        w: photoW,
        h: photoH,
      });
    }
  }
  return { W: STRIP_W, H, margin, gap, photoW, photoH, slots, brandTop: H - brandH, photoBorder };
};
