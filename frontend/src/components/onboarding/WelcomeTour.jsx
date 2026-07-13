import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Image as ImageIcon, Mail, Camera, Sparkles, ChevronLeft } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore.js';
import { useTourStore } from '../../stores/tourStore.js';
import { useOverlay } from '../../hooks/useOverlay.js';
import { popIn } from '../../animations/variants.js';

// The important bits, one per step. Icon tiles reuse the app's pastel palette.
const STEPS = [
  {
    icon: Heart,
    tint: 'bg-accent',
    title: 'Welcome to Ourverse',
    body: "A tiny private space for just the two of you. Here's the quick tour.",
  },
  {
    icon: ImageIcon,
    tint: 'bg-pastel-blue',
    title: 'Every memory, kept',
    body: 'Save your photos, videos and shared playlist together under “Us”, and replay them as a slideshow.',
  },
  {
    icon: Mail,
    tint: 'bg-pastel-pink',
    title: 'Love letters',
    body: 'Write each other letters. Unopened ones arrive sealed — tap to break the wax and read.',
  },
  {
    icon: Camera,
    tint: 'bg-mint',
    title: 'Photo booth',
    body: 'Snap photo-strip keepsakes solo, or start a shared booth and pose together from anywhere.',
  },
  {
    icon: Sparkles,
    tint: 'bg-butter',
    title: 'Dreams & plans',
    body: 'Pitch bucketlist ideas, seal the ones you both heart, and plan your dates on the calendar.',
  },
];

const WelcomeTour = () => {
  const isOpen = useTourStore((s) => s.isOpen);
  const markSeen = useTourStore((s) => s.markSeen);
  const userId = useAuthStore((s) => s.user?._id);
  const panelRef = useRef(null);
  const [step, setStep] = useState(0);

  const close = () => markSeen(userId);
  useOverlay({ isOpen, onClose: close, panelRef });

  // Always start from the top whenever it (re)opens.
  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  const isLast = step === STEPS.length - 1;
  const next = () => (isLast ? close() : setStep((s) => s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const current = STEPS[step];
  const Icon = current.icon;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome tour"
            className="card-cosmic relative w-full max-w-sm p-6 pt-5 outline-none"
            initial={popIn.initial}
            animate={popIn.animate}
            exit={popIn.exit}
            transition={popIn.transition}
          >
            {/* top row: back (from step 2) + skip */}
            <div className="flex items-center justify-between h-6 mb-1">
              {step > 0 ? (
                <button onClick={back} aria-label="Back" className="icon-btn -ml-2">
                  <ChevronLeft className="w-5 h-5" />
                </button>
              ) : (
                <span />
              )}
              {!isLast && (
                <button
                  onClick={close}
                  className="text-sm font-semibold text-content-faint hover:text-content transition-colors"
                >
                  Skip
                </button>
              )}
            </div>

            {/* stepped content (fixed min-height so the panel doesn't jump) */}
            <div className="min-h-[184px] flex flex-col items-center justify-center text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="flex flex-col items-center gap-3"
                >
                  <span
                    className={`w-16 h-16 rounded-2xl ${current.tint} border-2 border-line grid place-items-center text-ink shadow-soft`}
                  >
                    <Icon className="w-8 h-8" />
                  </span>
                  <h2 className="font-display text-2xl">{current.title}</h2>
                  <p className="text-sm text-content-muted max-w-[17rem]">{current.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* progress dots */}
            <div className="flex justify-center items-center gap-1.5 my-5">
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-5 bg-accent' : 'w-1.5 bg-content/20'
                  }`}
                />
              ))}
            </div>

            <motion.button whileTap={{ scale: 0.97 }} onClick={next} className="btn-primary w-full !py-3.5">
              {isLast ? "Let's go" : 'Next'}
            </motion.button>
            {!isLast && (
              <button
                onClick={close}
                className="w-full text-center text-sm text-content-faint hover:text-content transition-colors mt-3"
              >
                Skip the tour
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default WelcomeTour;
