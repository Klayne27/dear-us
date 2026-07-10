import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Heart,
  Shuffle,
  Camera,
  MapPin,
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
import MediaLightbox from "../components/common/MediaLightbox.jsx";
import { ShootingStar } from "../components/layout/CosmicBackground.jsx";
import { videoPoster, imgThumb } from "../utils/cloudinary.js";

const StatCard = ({ icon: Icon, label, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -4 }}
    className="card-cosmic p-5 flex items-center gap-4"
  >
    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shrink-0 shadow-glow-accent">
      <Icon className="w-5 h-5 text-white" />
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

  return (
    <div className="page-container">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-dreamy dark:bg-none dark:bg-surface-2/80 dark:border dark:border-line/10 p-6 mb-6 shadow-glow text-white dark:text-content">
        {[...Array(20)].map((_, i) => (
          <motion.span
            key={i}
            className="absolute text-white/70 dark:text-star/60 text-xs"
            style={{ left: `${(i * 23) % 100}%`, top: `${(i * 41) % 100}%` }}
            animate={{ opacity: [0.1, 1, 0.1] }}
            transition={{ repeat: Infinity, duration: 2 + (i % 5), delay: i * 0.2 }}
          >
            ✦
          </motion.span>
        ))}
        <ShootingStar delay="2s" top="10%" right="14%" />
        <ShootingStar delay="9s" top="45%" right="40%" />

        <div className="relative z-10 flex flex-col items-center gap-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-sm opacity-80">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
            <h1 className="font-display text-4xl mt-2 flex items-center justify-center gap-3">
              Welcome Home <Heart className="w-8 h-8 fill-current" />
            </h1>
            {/* <p className="mt-3 max-w-xl opacity-90">
              Hello {user?.name},{" "}
              {stats?.daysTogether != null
                ? `we've been building our universe for ${stats.daysTogether} days.`
                : "welcome to our little universe."}
            </p> */}
            {/* <div className="flex flex-wrap gap-3 mt-6 justify-center">
              <button
                onClick={() => setQuote((q) => getRandomQuote(q.text))}
                className="btn-secondary !bg-white/20 !text-white !border-white/30 dark:!bg-white/10 dark:!text-content dark:!border-white/10"
              >
                <Shuffle className="w-4 h-4" /> New quote
              </button>
              <button
                onClick={showRandomMemory}
                className="btn-secondary !bg-white/20 !text-white !border-white/30 dark:!bg-white/10 dark:!text-content dark:!border-white/10"
              >
                <Sparkles className="w-4 h-4" /> Random memory
              </button>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={sendHearts}
                className="btn-secondary !bg-white/20 !text-white !border-white/30 dark:!bg-white/10 dark:!text-content dark:!border-white/10"
              >
                <Heart className="w-4 h-4 fill-current" /> Send hearts
              </motion.button>
            </div> */}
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
        className="relative rounded-3xl card-cosmic border border-accent/15 p-6 mb-4 overflow-hidden"
      >
        <Quote className="absolute -top-0 right-5 w-7 h-7 text-accent/25 fill-accent/25" />
        <div className="relative pl-1">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-accent mb-2">
            Today, for the two of you
          </p>
          <p className="font-display italic text-lg text-content leading-snug">
            {quote.text}
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 mb-8">
        <button onClick={showRandomMemory} className="btn-secondary w-full !py-3">
          <Sparkles className="w-4 h-4" /> Random memory
        </button>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={sendHearts}
          className="btn-secondary w-full !py-3"
        >
          <Heart className="w-4 h-4 fill-current" /> Send hearts
        </motion.button>
      </div>

      {randomMemory && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-cosmic p-4 mb-8 flex gap-4 items-center"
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
        <div className="grid grid-cols-2 gap-3 mb-8">
          {/* <StatCard icon={CalendarHeart} label="Days together" value={stats?.daysTogether} delay={0} />
          <StatCard icon={Camera} label="Media uploaded" value={stats?.photosCount + stats?.videosCount} delay={0.05} /> */}
          <StatCard
            icon={Mail}
            label="Letters written"
            value={stats?.lettersCount}
            delay={0.15}
          />
          <StatCard
            icon={Mic}
            label="Voice notes"
            value={stats?.voiceNotesCount}
            delay={0.2}
          />
          <StatCard
            icon={MapPin}
            label="Strips snapped"
            value={stats?.stripsCount}
            delay={0.1}
          />
          <StatCard
            icon={CalendarDays}
            label="Plans ahead"
            value={stats?.upcomingPlans}
            delay={0.25}
          />
        </div>
      )}

      <UpcomingPlans />

      {/* <div className="grid gap-3">
        {[
          { to: "/timeline", label: "Relive our timeline", icon: CalendarHeart },
          { to: "/booth", label: "Hop in the photo booth", icon: Camera },
          { to: "/calendar", label: "Plan something together", icon: CalendarDays },
        ].map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <motion.div
              whileHover={{ y: -3 }}
              className="card-cosmic p-5 flex items-center gap-3 group"
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-5 h-5 text-accent" />
                <span className="absolute -top-1 -right-1.5 w-1 h-1 rounded-full bg-accent-2 opacity-0 group-hover:opacity-100 animate-twinkle" />
              </span>
              <span className="font-medium">{label}</span>
            </motion.div>
          </Link>
        ))}
      </div> */}
    </div>
  );
};

export default Home;
