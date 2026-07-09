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

const BLOBS = [
  'bg-pastel-pink/60 w-[38rem] h-[38rem] -top-40 -left-32',
  'bg-pastel-blue/60 w-[34rem] h-[34rem] top-1/3 -right-40',
  'bg-lavender/60 w-[30rem] h-[30rem] -bottom-32 left-1/4',
  'bg-accent/30 w-[26rem] h-[26rem] top-2/3 right-1/3',
];

const CosmicBackground = () => (
  <div aria-hidden className="cosmic-bg fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    {BLOBS.map((cls, i) => (
      <div
        key={i}
        className={`absolute rounded-full blur-3xl opacity-40 dark:opacity-20 animate-drift motion-reduce:animate-none ${cls}`}
        style={{ animationDelay: `${i * -6}s` }}
      />
    ))}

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
          className="absolute text-accent/40 text-xs animate-twinkle motion-reduce:animate-none"
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
        >
          ✦
        </span>
      ))}
    </div>
  </div>
);

export default CosmicBackground;
