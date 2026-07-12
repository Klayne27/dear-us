// Fixed ambient backdrop: aurora blobs in both themes, starfield in dark,
// a few faint sparkles in light. Pure CSS animation — no rAF, cheap on mobile.

const rand = (i, salt) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const STARS = Array.from({ length: 45 }, (_, i) => ({
  left: `${(rand(i, 1) * 100).toFixed(2)}%`,
  top: `${(rand(i, 2) * 100).toFixed(2)}%`,
  size: 1 + rand(i, 3) * 2,
  delay: `${(rand(i, 4) * 4).toFixed(2)}s`,
  duration: `${(2.5 + rand(i, 5) * 3).toFixed(2)}s`,
}));

const SPARKLES = Array.from({ length: 8 }, (_, i) => ({
  left: `${(8 + rand(i, 6) * 84).toFixed(2)}%`,
  top: `${(5 + rand(i, 7) * 90).toFixed(2)}%`,
  delay: `${(rand(i, 8) * 5).toFixed(2)}s`,
}));

export const ShootingStar = ({ delay = '3s', top = '12%', right = '8%' }) => (
  <span
    aria-hidden
    className="absolute h-px w-28 bg-gradient-to-l from-star/90 to-transparent rounded-full opacity-0 motion-reduce:hidden"
    style={{ top, right, animation: `shooting-star 9s ease-in ${delay} infinite` }}
  />
);

// Flat pastel shapes drifting slowly — no blur, neobrutalist sticker vibes.
const BLOBS = [
  'bg-pastel-pink/50 w-72 h-72 -top-16 -left-20',
  'bg-pastel-blue/50 w-60 h-60 top-1/3 -right-24',
  'bg-mint/60 w-52 h-52 -bottom-16 left-1/4',
  'bg-accent-2/40 w-40 h-40 top-2/3 right-1/3',
];

const CosmicBackground = () => (
  <div aria-hidden className="cosmic-bg fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    {/* grid paper, like a notebook page */}
    <div
      className="absolute inset-0 bg-grid-paper opacity-70 dark:opacity-25"
      style={{ backgroundSize: '44px 44px' }}
    />
    {/* {BLOBS.map((cls, i) => (
      <div
        key={i}
        className={`absolute rounded-full border-2 border-line/10 opacity-60 dark:opacity-10 animate-drift motion-reduce:animate-none ${cls}`}
        style={{ animationDelay: `${i * -6}s` }}
      />
    ))} */}

    {/* Night sky — dark mode only */}
    <div className="hidden dark:block">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-star animate-twinkle motion-reduce:animate-none"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}
      <ShootingStar delay="4s" top="14%" right="12%" />
      <ShootingStar delay="11s" top="55%" right="30%" />
    </div>

    {/* Daydream sparkles — light mode only */}
    <div className="block dark:hidden">
      {SPARKLES.map((s, i) => (
        <span
          key={i}
          className="absolute text-ink/25 text-xs animate-twinkle motion-reduce:animate-none"
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
        >
          ✦
        </span>
      ))}
    </div>
  </div>
);

export default CosmicBackground;
