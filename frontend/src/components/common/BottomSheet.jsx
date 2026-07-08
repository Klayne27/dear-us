import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useOverlay } from '../../hooks/useOverlay.js';

// Slide-up panel for forms (mobile-first). Focus lands on the panel itself,
// never an input, so the mobile keyboard stays closed until the user taps a
// field.
const BottomSheet = ({ isOpen, onClose, title, children, ariaLabel }) => {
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
            aria-label={ariaLabel || title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute bottom-0 inset-x-0 mx-auto w-full max-w-md card-cosmic !rounded-b-none !rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] outline-none max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <span aria-hidden className="block mx-auto mb-4 w-10 h-1 rounded-full bg-content/15" />
            <div className="flex items-center justify-between mb-4">
              {title ? (
                <h2 className="font-display text-xl flex items-center gap-2">
                  {title}
                  <span className="text-accent text-xs" aria-hidden>✦</span>
                </h2>
              ) : (
                <span />
              )}
              <button onClick={onClose} aria-label="Close" className="p-2 rounded-full hover:bg-accent/15">
                <X className="w-5 h-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default BottomSheet;
