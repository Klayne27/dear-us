import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ReactPlayer from 'react-player/youtube';
import { X, Pause, Play, ChevronLeft, ChevronRight, Music } from 'lucide-react';
import { useOverlay } from '../../hooks/useOverlay.js';

const SLIDE_MS = 4500;

const pickRandom = (length, avoid = -1) => {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  while (next === avoid) next = Math.floor(Math.random() * length);
  return next;
};

// Full-screen auto-advancing slideshow over the couple's memories, optionally
// scored by a random song from their playlist (picked again when one ends).
// items: [{ src, caption }]; songs: playable playlist entries.
const MemorySlideshow = ({ isOpen, onClose, items = [], withMusic = false, songs = [] }) => {
  const panelRef = useRef(null);
  useOverlay({ isOpen, onClose, panelRef });

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [songIndex, setSongIndex] = useState(0);

  // fresh start every time it opens
  useEffect(() => {
    if (isOpen) {
      setIndex(0);
      setPaused(false);
      setSongIndex(pickRandom(songs.length));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || paused || items.length < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [isOpen, paused, items.length]);

  const go = (delta) => setIndex((i) => (i + delta + items.length) % items.length);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, items.length]);

  const song = withMusic && songs.length > 0 ? songs[songIndex % songs.length] : null;
  const nextSrc = useMemo(
    () => (items.length > 1 ? items[(index + 1) % items.length]?.src : null),
    [items, index]
  );

  const item = items[index];

  return createPortal(
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          ref={panelRef}
          tabIndex={-1}
          className="fixed inset-0 z-[60] bg-black/95 outline-none overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* slide */}
          <div className="absolute inset-0 flex items-center justify-center">
            <AnimatePresence mode="sync">
              <motion.img
                key={index}
                src={item.src}
                alt={item.caption || ''}
                draggable={false}
                className="absolute max-h-full max-w-full object-contain select-none"
                initial={{ opacity: 0, scale: 1 }}
                animate={{ opacity: 1, scale: paused ? 1 : 1.06 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.8, ease: 'easeInOut' },
                  scale: { duration: SLIDE_MS / 1000 + 1, ease: 'linear' },
                }}
              />
            </AnimatePresence>
          </div>
          {/* preload the next slide so the crossfade never flashes */}
          {nextSrc && <img src={nextSrc} alt="" className="hidden" />}

          {/* top bar */}
          <div className="absolute top-0 inset-x-0 flex items-center justify-between p-4">
            <span className="badge !bg-surface-2 !text-content border-2 border-line px-3 py-1 text-xs">
              {index + 1} / {items.length}
            </span>
            <button
              onClick={onClose}
              aria-label="Close slideshow"
              className="p-2.5 rounded-full bg-surface-2 text-content border-2 border-line shadow-soft transition-transform duration-150 hover:scale-105 active:scale-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* caption */}
          {item.caption && (
            <motion.p
              key={`cap-${index}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-24 inset-x-0 text-center px-8 font-display font-bold text-lg text-white drop-shadow-[2px_2px_0_rgba(0,0,0,0.8)]"
            >
              {item.caption}
            </motion.p>
          )}

          {/* controls */}
          <div className="absolute bottom-0 inset-x-0 flex flex-col items-center gap-3 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => go(-1)}
                aria-label="Previous"
                className="p-2.5 rounded-full bg-surface-2 text-content border-2 border-line shadow-soft transition-transform duration-150 hover:scale-105 active:scale-90"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                className="p-3.5 rounded-full bg-accent text-ink border-2 border-line shadow-soft transition-transform duration-150 hover:scale-105 active:scale-90"
              >
                {paused ? <Play className="w-5 h-5 ml-0.5" /> : <Pause className="w-5 h-5" />}
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next"
                className="p-2.5 rounded-full bg-surface-2 text-content border-2 border-line shadow-soft transition-transform duration-150 hover:scale-105 active:scale-90"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* {song && (
              <span className="inline-flex items-center gap-1.5 max-w-[85vw] px-3 py-1 rounded-full bg-surface-2 text-content border-2 border-line text-xs font-bold">
                <Music className="w-3.5 h-3.5 shrink-0 text-accent" />
                <span className="truncate">{song.title}</span>
              </span>
            )} */}
          </div>

          {/* hidden audio bed — a random song from the playlist */}
          {song && (
            <div className="absolute w-px h-px opacity-0 pointer-events-none overflow-hidden" aria-hidden>
              <ReactPlayer
                url={song.youtubeLink}
                playing={!paused}
                width="100%"
                height="100%"
                onEnded={() => setSongIndex((i) => pickRandom(songs.length, i))}
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default MemorySlideshow;
