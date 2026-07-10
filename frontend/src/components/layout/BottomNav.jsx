import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { NAV_ITEMS } from "../../constants/navigation.js";

const primaryItems = NAV_ITEMS.slice(0, 4);
const leftItems = primaryItems.slice(0, 2);
const rightItems = primaryItems.slice(2, 4);

// Make sure your NAV_ITEMS have a 'label' property for this to work best!
const quickActions = NAV_ITEMS.filter((item) =>
  ["/voice-notes", "/songs", "/calendar"].includes(item.path),
);

const NavIcon = ({ path, icon: Icon, onClick }) => (
  <NavLink
    to={path}
    end={path === "/"}
    onClick={onClick}
    className="flex flex-col items-center justify-center w-full h-full py-2 group"
  >
    {({ isActive }) => (
      <div className="relative flex items-center justify-center p-2 transition-transform duration-200 group-hover:scale-110">
        {/* Subtle active background pill */}
        {isActive && (
          <motion.div
            layoutId="activeNavBackground"
            className="absolute inset-0 rounded-xl bg-accent/10 dark:bg-accent/20"
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          />
        )}
        <Icon
          className={`w-6 h-6 relative z-10 transition-colors duration-300 ${
            isActive ? "text-accent" : "text-content-muted group-hover:text-content"
          }`}
        />
      </div>
    )}
  </NavLink>
);

const QuickActionButton = ({ item, index, onNavigate, total }) => {
  // Create a subtle arc: the middle item goes slightly higher than the sides
  const isMiddle = index === Math.floor(total / 2);
  const yOffset = isMiddle ? -32 : -10;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.3 }}
      animate={{ opacity: 1, y: yOffset, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.5 }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 22,
        delay: index * 0.04, // Staggered entrance
      }}
      className="group pointer-events-auto flex flex-col items-center gap-2"
    >
      <NavLink
        to={item.path}
        onClick={onNavigate}
        aria-label={item.label}
        className="relative flex items-center justify-center w-12 h-12 transition-shadow bg-white border border-gray-100 rounded-full shadow-lg dark:bg-surface-2 dark:border-gray-700 hover:shadow-xl hover:scale-105 active:scale-95"
      >
        {({ isActive }) => (
          <item.icon
            className={
              isActive ? "text-accent" : "text-content-muted group-hover:text-content transition duration-300"
            }
          />
        )}
      </NavLink>

      {/* Label for clarity */}
      {/* <span className="px-2 py-0.5 text-[10px] font-medium tracking-wide text-white bg-black/60 dark:bg-black/80 backdrop-blur-md rounded-md shadow-sm">
        {item.label}
      </span> */}
    </motion.div>
  );
};

const BottomNav = () => {
  const [quickOpen, setQuickOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!quickOpen) return undefined;
    const onDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setQuickOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [quickOpen]);

  return (
    <div ref={containerRef} className="fixed inset-x-0 bottom-0 z-40">
      <AnimatePresence>
        {quickOpen && (
          <>
            {/* Optional backdrop overlay to dim the background behind the pop-out buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-0 inset-x-0 h-[100vh] bg-background/20 backdrop-blur-[2px] pointer-events-none"
            />

            <motion.div className="absolute flex items-end justify-center gap-5 px-6 pointer-events-none inset-x-0 bottom-[5.5rem]">
              {quickActions.map((item, i) => (
                <QuickActionButton
                  key={item.path}
                  item={item}
                  index={i}
                  total={quickActions.length}
                  onNavigate={() => setQuickOpen(false)}
                />
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="relative max-w-md mx-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <nav className="relative filter drop-shadow-xl ">
          <ul className="flex items-center justify-between px-6 py-2 glass-nav-cutout ">
            {leftItems.map((item) => (
              <li key={item.path} className="flex-1 h-12">
                <NavIcon {...item} onClick={() => setQuickOpen(false)} />
              </li>
            ))}

            {/* spacer so left/right items don't collide under the FAB */}
            <li className="shrink-0 w-[76px]" aria-hidden>
              <span className="block w-full h-full" />
            </li>

            {rightItems.map((item) => (
              <li key={item.path} className="flex-1 h-12">
                <NavIcon {...item} onClick={() => setQuickOpen(false)} />
              </li>
            ))}
          </ul>

          {/* Central FAB */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-6">
            {" "}
            <motion.button
              type="button"
              onClick={() => setQuickOpen((v) => !v)}
              aria-label={quickOpen ? "Close quick actions" : "Open quick actions"}
              aria-expanded={quickOpen}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center justify-center size-14 rounded-full transition-all duration-300 ${
                quickOpen
                  ? "bg-surface-2 text-content-muted border border-gray-200 dark:border-gray-700"
                  : "bg-gradient-to-br from-accent to-accent-2 text-white shadow-[0_8px_16px_rgba(var(--accent-color),0.4)]"
              }`}
            >
              <motion.span
                animate={{ rotate: quickOpen ? 45 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="flex items-center justify-center"
              >
                <Plus className="w-7 h-7" />
              </motion.span>
            </motion.button>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default BottomNav;
