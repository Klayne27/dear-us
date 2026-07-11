import { useEffect, useRef } from 'react';

// Shared by overlays that stack (Modal over page, ConfirmDialog over Modal,
// lightbox): only the topmost overlay reacts to Escape, and body scroll stays
// locked until the last one closes.
const overlayStack = [];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const useOverlay = ({ isOpen, onClose, panelRef }) => {
  // Callers pass inline arrows; keep the latest one in a ref so the effect
  // below only depends on isOpen. Re-running it on every parent render would
  // steal focus from whatever is focused inside the overlay (e.g. an input
  // mid-typing).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;

    const token = {};
    overlayStack.push(token);
    // Lock scroll on <html>, the page's scroll container — it keeps its scroll
    // offset while hidden. Hiding overflow on <body> instead would clip the
    // page to the body's 100% height, collapsing <html>'s scroll range and
    // snapping the page to the top.
    document.documentElement.style.overflowY = 'hidden';
    // Freeze the animated aurora while an overlay's backdrop-blur is on screen —
    // re-blurring moving content every frame is what janks on mobile.
    document.documentElement.classList.add('overlay-open');

    const restoreFocusTo = document.activeElement;
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) panel.focus();

    const handleKeyDown = (e) => {
      if (overlayStack[overlayStack.length - 1] !== token) return;
      if (e.key === 'Escape') {
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll(FOCUSABLE);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const i = overlayStack.indexOf(token);
      if (i !== -1) overlayStack.splice(i, 1);
      if (overlayStack.length === 0) {
        document.documentElement.style.overflowY = '';
        document.documentElement.classList.remove('overlay-open');
      }
      restoreFocusTo?.focus?.();
    };
  }, [isOpen, panelRef]);
};
