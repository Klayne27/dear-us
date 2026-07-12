import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useOverlay } from '../../hooks/useOverlay.js';
import { popIn } from '../../animations/variants.js';

const defaultVariants = popIn;

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md', variants, panelClassName }) => {
  const panelRef = useRef(null);
  useOverlay({ isOpen, onClose, panelRef });
  const motionProps = variants || defaultVariants;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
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
            className={`${panelClassName || 'card-cosmic'} relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto p-6 outline-none`}
            initial={motionProps.initial}
            animate={motionProps.animate}
            exit={motionProps.exit}
            transition={motionProps.transition || defaultVariants.transition}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center ${title ? 'justify-between mb-4' : 'justify-end mb-1'}`}>
              {title && (
                <h2 className="font-display text-xl text-gradient flex items-center gap-2">
                  {title}
                  <span className="text-accent text-xs" aria-hidden>✦</span>
                </h2>
              )}
              <button onClick={onClose} aria-label="Close modal" className="icon-btn">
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

export default Modal;
