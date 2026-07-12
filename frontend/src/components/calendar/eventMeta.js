// Shared event presentation: icon set, tints, and time formatting.
// Used by the Calendar page and the Home "Future plans" section.
import {
  Calendar as CalendarIcon, Heart, Plane, Cake, PartyPopper, Gift, Music,
  Mountain, Home as HomeIcon, UtensilsCrossed, Film, Camera, Gem, Car, Sun, Sparkles,
} from 'lucide-react';

// Icon keys are stored on the event; all lucide, stable names.
export const EVENT_ICONS = {
  calendar: CalendarIcon,
  heart: Heart,
  plane: Plane,
  cake: Cake,
  party: PartyPopper,
  gift: Gift,
  music: Music,
  mountain: Mountain,
  home: HomeIcon,
  dinner: UtensilsCrossed,
  movie: Film,
  camera: Camera,
  ring: Gem,
  car: Car,
  beach: Sun,
  sparkles: Sparkles,
};

// Flat pastel tiles with ink icons — neobrutalist sticker look.
const TINTS = [
  'bg-pastel-pink text-ink border-2 border-line/70 dark:text-ink',
  'bg-pastel-blue text-ink border-2 border-line/70 dark:text-ink',
  'bg-mint text-ink border-2 border-line/70 dark:text-ink',
];

export const iconTint = (key) =>
  TINTS[Math.max(0, Object.keys(EVENT_ICONS).indexOf(key)) % TINTS.length];

// "HH:mm" -> "h:mm AM/PM"
export const prettyTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const hr = h % 12 || 12;
  return `${hr}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
