// ---------------------------------------------------------------------------
// Motion presets — the app's animation vocabulary.
// Spring physics over linear easing; entrances land in ~150–350ms.
// Import these instead of hand-rolling transitions so every surface moves
// the same way.
// ---------------------------------------------------------------------------

// Shared spring characters
export const springSoft = { type: 'spring', stiffness: 260, damping: 26 }; // panels, cards
export const springSnappy = { type: 'spring', stiffness: 400, damping: 30 }; // thumbs, toggles
export const springGentle = { type: 'spring', stiffness: 170, damping: 22 }; // decorative floats

// Feather-soft ease for opacity-only moves
export const easeSoft = [0.22, 1, 0.36, 1];

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3, ease: 'easeOut' },
};

export const slideUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 24 },
  transition: springSoft,
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.92 },
  transition: springSoft,
};

// Modal / dialog panels: rises and settles with a spring, exits quickly.
export const popIn = {
  initial: { opacity: 0, scale: 0.94, y: 16 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: 12 },
  transition: springSoft,
};

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.3, ease: easeSoft },
};

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.06 },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: springSoft },
};

export const flipCard = {
  front: { rotateY: 0 },
  back: { rotateY: 180 },
};

// Micro-interactions for buttons / tappable cards
export const tap = { scale: 0.96 };
export const tapSmall = { scale: 0.9 };
export const hoverLift = { y: -3 };
