import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Shuffle, Camera, MapPin, Mail, Mic, Sparkles, CalendarHeart } from 'lucide-react';
import { format } from 'date-fns';
import { useStats } from '../hooks/useStats.js';
import { useAuthStore } from '../stores/authStore.js';
import { getRandomQuote } from '../constants/quotes.js';
import { useMemories } from '../hooks/useMemories.js';
import Loader from '../components/common/Loader.jsx';
import { Link } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -4 }}
    className="card-soft p-5 flex items-center gap-4"
  >
    <div className="w-11 h-11 rounded-full bg-gradient-dreamy flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-2xl font-display">{value ?? '—'}</p>
      <p className="text-xs text-ink/50 dark:text-white/40">{label}</p>
    </div>
  </motion.div>
);

const Home = () => {
  const user = useAuthStore((s) => s.user);
  const { data: stats, isLoading } = useStats();
  const [quote, setQuote] = useState(getRandomQuote());
  const memoriesQuery = useMemories({ limit: 50 });

  const allMemories = useMemo(
    () => memoriesQuery.data?.pages.flatMap((p) => p.items) || [],
    [memoriesQuery.data]
  );

  const [randomMemory, setRandomMemory] = useState(null);

  const showRandomMemory = () => {
    if (allMemories.length === 0) return;
    setRandomMemory(allMemories[Math.floor(Math.random() * allMemories.length)]);
  };

  return (
    <div className="page-container">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-dreamy p-8 sm:p-12 mb-10 shadow-glow">
        {[...Array(20)].map((_, i) => (
          <motion.span
            key={i}
            className="absolute text-white/70 text-xs"
            style={{ left: `${(i * 23) % 100}%`, top: `${(i * 41) % 100}%` }}
            animate={{ opacity: [0.1, 1, 0.1] }}
            transition={{ repeat: Infinity, duration: 2 + (i % 5), delay: i * 0.2 }}
          >
            ✦
          </motion.span>
        ))}
        <motion.div
          className="absolute right-8 top-8 text-3xl"
          animate={{ y: [0, -20, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 5 }}
        >
          💗
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 text-white">
          <p className="text-sm opacity-80">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
          <h1 className="font-display text-4xl sm:text-5xl mt-2 flex items-center gap-3">
            Welcome Home <Heart className="w-8 h-8 fill-white" />
          </h1>
          <p className="mt-3 max-w-xl opacity-90">Hello {user?.name}, {stats?.daysTogether != null ? `we've been building our universe for ${stats.daysTogether} days.` : 'welcome to our little universe.'}</p>
          <motion.p key={quote} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="italic mt-5 max-w-lg opacity-90">
            "{quote}"
          </motion.p>
          <div className="flex flex-wrap gap-3 mt-6">
            <button onClick={() => setQuote(getRandomQuote())} className="btn-secondary !bg-white/20 !text-white !border-white/30">
              <Shuffle className="w-4 h-4" /> New quote
            </button>
            <button onClick={showRandomMemory} className="btn-secondary !bg-white/20 !text-white !border-white/30">
              <Sparkles className="w-4 h-4" /> Random memory
            </button>
          </div>
        </motion.div>
      </div>

      {randomMemory && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-soft p-4 mb-8 flex gap-4 items-center"
        >
          {randomMemory.type === 'photo' && (
            <img src={randomMemory.mediaUrl} alt={randomMemory.title} className="w-20 h-20 rounded-xl object-cover" />
          )}
          <div>
            <p className="font-display text-lg">{randomMemory.title}</p>
            <p className="text-sm text-ink/60 dark:text-white/50 line-clamp-2">{randomMemory.description}</p>
          </div>
        </motion.div>
      )}

      {isLoading ? (
        <Loader label="Counting our moments..." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
          <StatCard icon={CalendarHeart} label="Days together" value={stats?.daysTogether} delay={0} />
          <StatCard icon={Camera} label="Photos uploaded" value={stats?.photosCount} delay={0.05} />
          <StatCard icon={MapPin} label="Places visited" value={stats?.placesVisited} delay={0.1} />
          <StatCard icon={Mail} label="Letters written" value={stats?.lettersCount} delay={0.15} />
          <StatCard icon={Mic} label="Voice notes" value={stats?.voiceNotesCount} delay={0.2} />
          <StatCard icon={Sparkles} label="Dreams completed" value={stats?.dreamsCompleted} delay={0.25} />
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { to: '/timeline', label: 'Relive our timeline', icon: CalendarHeart },
          { to: '/polaroid-wall', label: 'Visit the polaroid wall', icon: Camera },
          { to: '/dreams', label: 'Dream a little more', icon: Sparkles },
        ].map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <motion.div whileHover={{ y: -3 }} className="card-soft p-5 flex items-center gap-3">
              <Icon className="w-5 h-5 text-pastel-pink-dark" />
              <span className="font-medium">{label}</span>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
