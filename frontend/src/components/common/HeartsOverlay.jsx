import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSocket } from '../../context/SocketContext.jsx';

const EMOJI = ['💗', '💖', '💕', '💘', '💞', '🩷','🧡','💛','💚','💙','🩵','🤎','🖤','🩶','🤍'];

const MAX_HEARTS = 40;
let heartId = 1;

const makeHearts = () =>
  Array.from({ length: 2 + Math.floor(Math.random() * 4) }, () => ({
    id: heartId++,
    emoji: EMOJI[Math.floor(Math.random() * EMOJI.length)],
    x: 8 + Math.random() * 84, // vw
    size: 18 + Math.random() * 18, // px
    sway: (Math.random() - 0.5) * 120, // px of horizontal drift
    duration: 2.5 + Math.random() * 1.5,
    delay: Math.random() * 0.35,
  }));

// Full-viewport floating hearts. Mounted once in AppLayout so bursts land on
// the receiver wherever they are in the app. Sources:
//  - socket 'hearts:burst'  → partner tapped their button
//  - window 'hearts:local'  → this user tapped (instant feedback, no round-trip)
const HeartsOverlay = () => {
  const socket = useSocket();
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const spawn = () => {
      if (reduced.matches) return;
      setHearts((prev) => [...prev, ...makeHearts()].slice(-MAX_HEARTS));
    };

    window.addEventListener('hearts:local', spawn);
    socket?.on('hearts:burst', spawn);
    return () => {
      window.removeEventListener('hearts:local', spawn);
      socket?.off('hearts:burst', spawn);
    };
  }, [socket]);


  const remove = (id) => setHearts((prev) => prev.filter((h) => h.id !== id));

  return createPortal(
    <div aria-hidden className="fixed inset-0 z-[80] overflow-hidden pointer-events-none">
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            className="absolute bottom-0 select-none"
            style={{ left: `${h.x}vw`, fontSize: h.size }}
            initial={{ y: 40, x: 0, opacity: 0, scale: 0.4 }}
            animate={{
              y: '-92vh',
              x: [0, h.sway, -h.sway * 0.5, h.sway * 0.8],
              opacity: [0, 1, 1, 0],
              scale: [0.4, 1, 1, 0.8],
              rotate: [0, h.sway > 0 ? 12 : -12, 0],
            }}
            transition={{ duration: h.duration, delay: h.delay, ease: 'easeOut' }}
            onAnimationComplete={() => remove(h.id)}
          >
            {h.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
};

export default HeartsOverlay;
