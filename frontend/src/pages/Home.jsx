import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Heart,
  Shuffle,
  Camera,
  Mail,
  Mic,
  Sparkles,
  CalendarHeart,
  CalendarDays,
  Play,
  Quote,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useStats } from "../hooks/useStats.js";
import { useAuthStore } from "../stores/authStore.js";
import { useSocket } from "../context/SocketContext.jsx";
import { getDailyQuote, getRandomQuote } from "../constants/quotes.js";
import { useMemories } from "../hooks/useMemories.js";
import Loader from "../components/common/Loader.jsx";
import OrbitHero from "../components/home/OrbitHero.jsx";
import UpcomingPlans from "../components/home/UpcomingPlans.jsx";
import IdeaSparks from "../components/home/IdeaSparks.jsx";
import MediaLightbox from "../components/common/MediaLightbox.jsx";
import { ShootingStar } from "../components/layout/CosmicBackground.jsx";
import { videoPoster, imgThumb } from "../utils/cloudinary.js";

// tint = light pastel fill; dark mode falls back to the neutral card surface so
// the color only plays in the light "daydream" theme (same trick as the hero).
const StatCard = ({ icon: Icon, label, value, delay, tint = "bg-surface-2" }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, type: "spring", stiffness: 260, damping: 26 }}
    whileHover={{ y: -4 }}
    className={`rounded-2xl border-2 border-line shadow-soft p-5 flex items-center gap-4 transition-shadow duration-200 hover:shadow-lift ${tint} dark:bg-surface-2`}
  >
    <div className="w-11 h-11 rounded-full bg-accent border-2 border-line flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-ink" />
    </div>
    <div>
      <p className="text-2xl font-display">{value ?? "—"}</p>
      <p className="text-xs text-content-faint">{label}</p>
    </div>
  </motion.div>
);

const Home = () => {
  const user = useAuthStore((s) => s.user);
  const { data: stats, isLoading } = useStats();
  const socket = useSocket();
  const [quote, setQuote] = useState(getDailyQuote());
  const memoriesQuery = useMemories({ limit: 50 });
  const lastOfflineHint = useRef(0);

  const sendHearts = () => {
    // instant local burst for feedback, no round-trip needed
    window.dispatchEvent(new CustomEvent("hearts:local"));
    socket?.emit("hearts:send", { name: user?.name }, (ack) => {
      if (ack && ack.delivered === 0 && Date.now() - lastOfflineHint.current > 10_000) {
        lastOfflineHint.current = Date.now();
        // toast("Sent into the stars — they'll feel it when they're back 💫");
      }
    });
  };

  const allMemories = useMemo(
    () => memoriesQuery.data?.pages.flatMap((p) => p.items) || [],
    [memoriesQuery.data],
  );

  const [randomMemory, setRandomMemory] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const showRandomMemory = () => {
    if (allMemories.length === 0) return;
    setRandomMemory(allMemories[Math.floor(Math.random() * allMemories.length)]);
  };

  const memoryHasMedia =
    randomMemory && (randomMemory.type === "photo" || randomMemory.type === "video");
  const lightboxItems = memoryHasMedia
    ? [
        {
          type: randomMemory.type === "video" ? "video" : "image",
          src: randomMemory.mediaUrl,
          poster:
            randomMemory.type === "video"
              ? videoPoster(randomMemory.mediaUrl)
              : undefined,
          caption: randomMemory.title,
        },
      ]
    : [];

  const stars = useMemo(() => {
    return [...Array(20)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      scale: Math.random() * 0.6 + 0.4, // Random size between 0.4x and 1x
      duration: 2 + Math.random() * 3, // Random twinkle duration
      delay: Math.random() * 2, // Random start delay
    }));
  }, []);

  return (
    <div className="page-container">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-dreamy dark:bg-none dark:bg-surface-2 border-2 border-line shadow-glow p-6 mb-6 text-ink dark:text-content">
        {stars.map((star, i) => (
          <motion.span
            key={i}
            className="absolute text-ink/30 dark:text-star/60 text-xs inline-block"
            style={{
              left: star.left,
              top: star.top,
              transform: `scale(${star.scale})`,
            }}
            animate={{ opacity: [0.1, 1, 0.1] }}
            transition={{
              repeat: Infinity,
              duration: star.duration,
              delay: star.delay,
            }}
          >
            ✦
          </motion.span>
        ))}
        <ShootingStar delay="2s" top="10%" right="14%" />
        <ShootingStar delay="9s" top="45%" right="40%" />

        <div className="relative z-10 flex flex-col items-center gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-sm opacity-80">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
            <h1 className="font-display text-4xl mt-2 flex items-center justify-center gap-3">
              Our Space <Heart className="w-8 h-8 fill-current" />
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
          >
            <OrbitHero days={stats?.daysTogether} />
          </motion.div>
        </div>
      </div>

      <motion.div
        key={quote.text}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl border-2 border-line shadow-soft bg-pastel-pink dark:bg-surface-2 p-6 mb-6 overflow-hidden"
      >
        <Quote className="absolute -top-0 right-5 w-7 h-7 text-accent/25 fill-accent/25" />
        <div className="relative pl-1">
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-accent mb-2">
            Today, for the two of you
          </p>
          <p className="font-display italic text-lg text-content leading-snug">
            {quote.text}
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button onClick={showRandomMemory} className="btn-secondary w-full !py-3 text-xs">
          Random memory
        </button>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={sendHearts}
          className="btn-secondary w-full !py-3 text-xs"
        >
          Send hearts
        </motion.button>
      </div>

      {randomMemory && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-cosmic p-4 mb-6 flex gap-4 items-center"
        >
          {memoryHasMedia && (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="relative shrink-0 rounded-xl overflow-hidden focus-visible:ring-2 focus-visible:ring-accent outline-none group"
              aria-label={`View ${randomMemory.title}`}
            >
              <img
                src={
                  randomMemory.type === "video"
                    ? videoPoster(randomMemory.mediaUrl)
                    : imgThumb(randomMemory.mediaUrl, 240)
                }
                alt={randomMemory.title}
                className="w-20 h-20 object-cover group-hover:scale-105 transition-transform"
              />
              {randomMemory.type === "video" && (
                <span className="absolute inset-0 grid place-items-center bg-black/20">
                  <Play className="w-6 h-6 text-white drop-shadow" />
                </span>
              )}
            </button>
          )}
          <div>
            <p className="font-display text-lg">{randomMemory.title}</p>
            <p className="text-sm text-content-muted line-clamp-2">
              {randomMemory.description}
            </p>
          </div>
        </motion.div>
      )}

      <MediaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />

      {isLoading ? (
        <Loader label="Counting our moments..." />
      ) : (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* <StatCard icon={CalendarHeart} label="Days together" value={stats?.daysTogether} delay={0} />
          <StatCard icon={Camera} label="Media uploaded" value={stats?.photosCount + stats?.videosCount} delay={0.05} /> */}
          <StatCard
            icon={Mail}
            label="Letters written"
            value={stats?.lettersCount}
            delay={0.15}
            tint="bg-peach"
          />
          <StatCard
            icon={Mic}
            label="Voice notes"
            value={stats?.voiceNotesCount}
            delay={0.2}
            tint="bg-pastel-blue"
          />
          <StatCard
            icon={Camera}
            label="Strips snapped"
            value={stats?.stripsCount}
            delay={0.1}
            tint="bg-cream"
          />
          <StatCard
            icon={CalendarDays}
            label="Plans ahead"
            value={stats?.upcomingPlans}
            delay={0.25}
            tint="bg-butter"
          />
        </div>
      )}

      <UpcomingPlans />
      <IdeaSparks />
    </div>
  );
};

export default Home;
