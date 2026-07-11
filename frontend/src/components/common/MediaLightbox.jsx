import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useOverlay } from "../../hooks/useOverlay.js";
import { imgFull, videoSrc } from "../../utils/cloudinary.js";

// Full-screen media viewer. `index` is null when closed.
// items: [{ type: 'image' | 'video', src, poster?, caption? }]
const MediaLightbox = ({ items = [], index = null, onClose, onIndexChange }) => {
  const { pathname } = useLocation();
  const panelRef = useRef(null);
  const isOpen = index != null && items.length > 0;
  useOverlay({ isOpen, onClose, panelRef });

  const go = (delta) => {
    if (!isOpen || items.length < 2) return;
    onIndexChange?.((index + delta + items.length) % items.length);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, index, items.length]);

  const item = isOpen ? items[index] : null;

  return createPortal(
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          ref={panelRef}
          tabIndex={-1}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-sm outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <>
            <button
              onClick={onClose}
              aria-label="Close viewer"
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            {items.length > 1 && (
              <>
                <span className="absolute top-5 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium">
                  {index + 1} / {items.length}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                  aria-label="Previous"
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                  aria-label="Next"
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                className="max-w-[92vw] max-h-[85vh] flex flex-col items-center"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                drag={items.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(e, info) => {
                  if (info.offset.x < -80 || info.velocity.x < -500) go(1);
                  else if (info.offset.x > 80 || info.velocity.x > 500) go(-1);
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {item.type === "video" ? (
                  <video
                    src={videoSrc(item.src)}
                    poster={item.poster}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[80vh] max-w-[92vw] rounded-xl shadow-glow"
                  />
                ) : (
                  <img
                    src={imgFull(item.src)}
                    alt={item.caption || ""}
                    draggable={false}
                    className={`max-h-[80vh] max-w-[92vw] object-contain ${pathname.includes("/booth") ? "" : "rounded-xl"} shadow-glow select-none`}
                  />
                )}
                {item.caption && (
                  <p className="mt-3 text-white/85 text-sm text-center max-w-xl px-4">
                    {item.caption}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default MediaLightbox;
