import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { GitCommit, Image, LayoutGrid, Mail, Mic, BellOff, CalendarDays, Lightbulb, ListChecks, Hand, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNotificationItems, useMarkAllNotificationsRead } from '../../hooks/useNotifications.js';
import { useOverlay } from '../../hooks/useOverlay.js';
import Loader from '../common/Loader.jsx';

const TINT_PINK = 'bg-pastel-pink text-ink border-2 border-line/70 dark:text-ink';
const TINT_BLUE = 'bg-pastel-blue text-ink border-2 border-line/70 dark:text-ink';
const TINT_MINT = 'bg-mint text-ink border-2 border-line/70 dark:text-ink';
const TINT_BUTTER = 'bg-butter text-ink border-2 border-line/70 dark:text-ink';

const TYPE_META = {
  timeline: { icon: GitCommit, verb: 'added a milestone to the timeline', path: '/timeline', tint: TINT_BLUE },
  memory: { icon: Image, verb: 'added a memory', path: '/us', tint: TINT_PINK },
  idea: { icon: Lightbulb, verb: 'pitched a new idea', path: '/bucketlist', tint: TINT_MINT },
  bucketlist: { icon: ListChecks, verb: 'sealed an idea into your bucketlist', path: '/bucketlist', tint: TINT_PINK },
  nudge: { icon: Hand, verb: 'nudged you to heart an idea', path: '/bucketlist', tint: TINT_BUTTER },
  hearts: { icon: Heart, verb: 'sent you hearts', path: '/', tint: TINT_PINK },
  polaroid: { icon: LayoutGrid, verb: 'pinned a polaroid', path: '/booth', tint: TINT_MINT },
  strip: { icon: LayoutGrid, verb: 'saved a photo-booth strip', path: '/booth', tint: TINT_MINT },
  letter: { icon: Mail, verb: 'sent you a letter', path: '/letters', tint: TINT_PINK },
  voiceNote: { icon: Mic, verb: 'left a voice note', path: '/voice-notes', tint: TINT_BLUE },
  event: { icon: CalendarDays, verb: 'added a plan to the calendar', path: '/calendar', tint: TINT_MINT },
};

// Mounted fresh each time the sheet opens: remembers which items were unread
// at that moment (so "new" styling survives the mark-all-read), then marks
// everything read.
const SheetContent = ({ onClose }) => {
  const { items, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useNotificationItems();
  const markAll = useMarkAllNotificationsRead();
  const navigate = useNavigate();

  // Grows as pages stream in, so "new" styling sticks to everything that was
  // unread while the sheet is open (mark-all flips isRead in the cache).
  const newIdsRef = useRef(new Set());
  items.forEach((n) => {
    if (!n.isRead) newIdsRef.current.add(n._id);
  });
  const newIds = newIdsRef.current;

  useEffect(() => {
    if (items.some((n) => !n.isRead)) markAll.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Infinite scroll: pull the next page of 30 when the sentinel enters view.
  const { ref: sentinelRef, inView } = useInView({ rootMargin: '120px' });
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const open = (n) => {
    onClose();
    navigate(TYPE_META[n.type]?.path || '/');
  };

  if (isLoading) return <Loader label="Checking for news..." />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <BellOff className="w-8 h-8 text-content-faint" />
        <p className="text-sm text-content-muted">Nothing yet. Go make a memory together</p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 max-h-[55vh] overflow-y-auto -mx-2 px-2">
      {items.map((n) => {
        const meta = TYPE_META[n.type] || TYPE_META.memory;
        const Icon = meta.icon;
        const isNew = newIds.has(n._id);
        return (
          <button
            key={n._id}
            type="button"
            onClick={() => open(n)}
            className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition-all duration-200 ease-out-soft hover:bg-accent/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${
              isNew ? 'bg-accent/10' : ''
            }`}
          >
            <span className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${meta.tint}`}>
              <Icon className="w-4 h-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm">
                <span className="font-semibold">{n.actor?.name || 'Someone'}</span> {meta.verb}
              </span>
              {n.title && <span className="block text-xs text-content-muted truncate">"{n.title}"</span>}
              <span className="block text-[11px] text-content-faint mt-0.5">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </span>
            </span>
            {isNew && <span className="w-2 h-2 rounded-full bg-accent shrink-0 mt-1.5" aria-label="New" />}
          </button>
        );
      })}

      {/* sentinel for react-intersection-observer */}
      <div ref={sentinelRef} aria-hidden className="h-px" />
      {isFetchingNextPage && (
        <p className="py-2 text-center text-xs text-content-faint">Loading more…</p>
      )}
    </div>
  );
};

const NotificationsSheet = ({ isOpen, onClose }) => {
  const panelRef = useRef(null);
  useOverlay({ isOpen, onClose, panelRef });

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute bottom-0 inset-x-0 mx-auto w-full max-w-md card-cosmic !rounded-b-none !rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <span aria-hidden className="block mx-auto mb-4 w-10 h-1 rounded-full bg-content/15" />
            <h2 className="font-display text-xl mb-4 flex items-center gap-2">
              Notifications <span className="text-accent text-xs" aria-hidden>✦</span>
            </h2>
            <SheetContent onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default NotificationsSheet;
