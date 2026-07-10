import { Heart } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers.js';
import { imgAvatar } from '../../utils/cloudinary.js';

const Orb = ({ user, radius, duration, colorClass, reverse = false }) => (
  <div
    className="absolute left-1/2 top-1/2 -ml-6 -mt-6 motion-reduce:hidden"
    style={{
      '--orbit-r': `${radius}px`,
      animation: `orbit ${duration}s linear infinite${reverse ? ' reverse' : ''}`,
    }}
  >
    <div
      className={`w-12 h-12 rounded-full overflow-hidden ring-2 ring-white/70 shadow-glow-accent flex items-center justify-center text-white font-semibold ${colorClass}`}
    >
      {user?.avatar ? (
        <img src={imgAvatar(user.avatar, 96)} alt={user.name} className="w-full h-full object-cover" />
      ) : (
        user?.name?.[0] || '💫'
      )}
    </div>
  </div>
);

// The couple orbiting their days-together counter.
const OrbitHero = ({ days }) => {
  const { data: users } = useUsers();
  const [a, b] = users || [];

  return (
    <div className="relative w-60 h-60 shrink-0 select-none" aria-label={days != null ? `${days} days together` : undefined}>
      {/* orbit rings */}
      <div className="absolute inset-4 rounded-full border border-white/30 dark:border-line/20" />
      <div className="absolute inset-12 rounded-full border border-white/40 dark:border-line/25" />

      {/* center: pulsing heart + counter */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {/* <Heart className="w-7 h-7 fill-current text-white dark:text-accent animate-float" /> */}
        {days != null ? (
          <>
            <span className="font-display text-5xl leading-none text-white dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-accent dark:to-accent-2">
              {days}
            </span>
            <span className="text-xs mt-1.5 opacity-80 max-w-[9rem] mb-5">days in our universe</span>
          </>
        ) : (
          <span className="text-sm opacity-80 max-w-[9rem]">our little universe</span>
        )}
      </div>

      <Orb user={a} radius={104} duration={22} colorClass="bg-pastel-pink-dark" />
      <Orb user={b} radius={72} duration={14} colorClass="bg-pastel-blue-dark" reverse />
    </div>
  );
};

export default OrbitHero;
