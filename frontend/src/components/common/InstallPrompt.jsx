import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Download, Share, Plus } from 'lucide-react';
import { useInstallPrompt } from '../../hooks/useInstallPrompt.js';
import { useAuthStore } from '../../stores/authStore.js';
import { usePush } from '../../hooks/usePush.js';

const DISMISS_KEY = 'ou-install-dismissed';

// Floating card shown once after sign-in inviting the user to install the PWA.
// Android/desktop: real install prompt. iOS: Share → Add to Home Screen steps.
const InstallPrompt = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { canInstall, installed, iosNeedsInstall, promptInstall } = useInstallPrompt();
  const { subscribe } = usePush();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !installed && !dismissed && (canInstall || iosNeedsInstall)) {
      const t = setTimeout(() => setOpen(true), 1200); // let the app settle after login
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isAuthenticated, installed, dismissed, canInstall, iosNeedsInstall]);

  const close = (remember) => {
    setOpen(false);
    if (remember) {
      localStorage.setItem(DISMISS_KEY, '1');
      setDismissed(true);
    }
  };

  const install = async () => {
    const accepted = await promptInstall();
    if (accepted) subscribe(); // ask for notifications right after installing
    close(accepted);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-[45] flex justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="pointer-events-auto w-full max-w-md card-cosmic p-4 relative"
          >
            <button
              onClick={() => close(true)}
              aria-label="Dismiss"
              className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-accent/15"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3">
              <img src="/pwa-192x192.png" alt="" className="w-12 h-12 rounded-xl shrink-0" />
              <div className="min-w-0 pr-6">
                <p className="font-display text-base">Add Our Universe to your home screen</p>
                <p className="text-xs text-content-muted">Open it like an app and get love notes as notifications 💗</p>
              </div>
            </div>

            {iosNeedsInstall ? (
              <div className="mt-3 text-sm text-content-muted space-y-1.5">
                <p className="flex items-center gap-1.5">
                  1. Tap <Share className="w-4 h-4 text-accent" /> Share in Safari
                </p>
                <p className="flex items-center gap-1.5">
                  2. Choose <Plus className="w-4 h-4 text-accent" /> “Add to Home Screen”
                </p>
                <button onClick={() => close(true)} className="btn-secondary w-full !py-2 mt-1 text-sm">
                  Got it
                </button>
              </div>
            ) : (
              <div className="flex gap-2 mt-3">
                <button onClick={() => close(true)} className="btn-secondary flex-1 !py-2 text-sm">
                  Maybe later
                </button>
                <button onClick={install} className="btn-primary flex-1 !py-2 text-sm">
                  <Download className="w-4 h-4" /> Install
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default InstallPrompt;
