import { Heart } from 'lucide-react';

// A scalloped wax-seal shape: N rounded bumps around a base circle. rBump is the
// tangent-circle radius so the scallops meet cleanly (classic "cloud" edge).
const scallopedPath = (size, bumps) => {
  const c = size / 2;
  const step = (Math.PI * 2) / bumps;
  const R = c * 0.78;
  const rBump = (R * Math.sin(step / 2)) / (1 - Math.sin(step / 2));
  let d = '';
  for (let i = 0; i < bumps; i += 1) {
    const a1 = i * step - Math.PI / 2;
    const a2 = (i + 1) * step - Math.PI / 2;
    const x1 = c + Math.cos(a1) * R;
    const y1 = c + Math.sin(a1) * R;
    const x2 = c + Math.cos(a2) * R;
    const y2 = c + Math.sin(a2) * R;
    if (i === 0) d += `M ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    d += ` A ${rBump.toFixed(2)} ${rBump.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  return `${d} Z`;
};

const SIZE = 64;
const SEAL_PATH = scallopedPath(SIZE, 11);

// Neobrutalist wax seal: flat accent fill, 2px ink outline, hard offset shadow,
// an embossed dashed ring and a pressed heart. Tilted like it was stamped by hand.
const WaxSeal = ({ className = '' }) => (
  <div className={`relative ${className}`} style={{ width: SIZE, height: SIZE }} aria-hidden>
    <svg
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="overflow-visible -rotate-[7deg]"
    >
      {/* hard offset shadow */}
      <path d={SEAL_PATH} transform="translate(2.5,3)" fill="rgb(var(--shadow-ink))" />
      {/* wax body */}
      <path
        d={SEAL_PATH}
        fill="rgb(var(--accent))"
        stroke="rgb(var(--line))"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* embossed inner ring */}
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={SIZE * 0.27}
        fill="none"
        stroke="rgb(var(--line) / 0.5)"
        strokeWidth="1.5"
        strokeDasharray="1.5 3"
      />
    </svg>
    <Heart className="absolute inset-0 m-auto w-5 h-5 text-ink" fill="currentColor" />
  </div>
);

export default WaxSeal;
