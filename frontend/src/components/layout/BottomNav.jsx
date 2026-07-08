import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, Moon, Sun, LogOut, Ellipsis } from "lucide-react";
import { NAV_ITEMS } from "../../constants/navigation.js";
import { useThemeStore } from "../../stores/themeStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { useLogout } from "../../hooks/useAuth.js";
import { useOverlay } from "../../hooks/useOverlay.js";

const primaryItems = NAV_ITEMS.slice(0, 4);

const filteredNavItems = (navItems) => {
  return NAV_ITEMS.filter((item) => item.path !== "/letters");
};

const NavIcon = ({ label, path, icon: Icon, onClick }) => (
  <NavLink
    to={path}
    end={path === "/"}
    onClick={onClick}
    className="flex flex-col items-center gap-1 py-1.5"
  >
    {({ isActive }) => (
      <>
        <motion.div
          animate={{ scale: isActive ? 1.15 : 1 }}
          className={`p-1.5 rounded-full ${isActive ? "bg-gradient-to-r from-accent to-accent-2 shadow-glow-accent" : ""}`}
        >
          <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-content-muted"}`} />
        </motion.div>
        <span
          className={`text-[10px] font-medium ${isActive ? "text-accent" : "text-content-faint"}`}
        >
          {label}
        </span>
      </>
    )}
  </NavLink>
);

const MoreSheet = ({ isOpen, onClose }) => {
  const panelRef = useRef(null);
  useOverlay({ isOpen, onClose, panelRef });
  const { theme, toggleTheme } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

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
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="absolute bottom-0 inset-x-0 mx-auto w-full max-w-md card-cosmic !rounded-b-none !rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              aria-hidden
              className="block mx-auto mb-4 w-10 h-1 rounded-full bg-content/15"
            />

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-gradient-dreamy flex items-center justify-center text-white text-sm font-semibold overflow-hidden shrink-0">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.name?.[0]
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-content-faint">our universe, in your pocket</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-5">
              {filteredNavItems(NAV_ITEMS).map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1.5 py-3 rounded-2xl transition-colors ${
                      isActive
                        ? "bg-gradient-to-br from-accent to-accent-2 text-white shadow-glow-accent"
                        : "hover:bg-accent/10 text-content-muted"
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium text-center leading-tight">
                    {label}
                  </span>
                </NavLink>
              ))}
            </div>
            {/* 
            <div className="flex gap-2 pt-4 border-t border-line/40 dark:border-white/10">
              <button onClick={toggleTheme} className="btn-secondary flex-1 !py-2.5 text-sm">
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </button>
              <button
                onClick={() => logout.mutate()}
                className="flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-red-400 border border-red-400/30 hover:bg-red-400/10 transition"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div> */}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

const BottomNav = () => {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav className="fixed bottom-0 inset-x-0 z-40">
        <ul className="mx-auto w-full max-w-md glass border-t border-line/40 dark:border-white/10 px-2 py-2 pb-[env(safe-area-inset-bottom)] flex justify-between">
          {primaryItems.map((item) => (
            <li key={item.path} className="flex-1">
              <NavIcon {...item} />
            </li>
          ))}
          <li className="flex-1">
            <button
              onClick={() => setMoreOpen(true)}
              className="w-full flex flex-col items-center gap-1 py-1.5"
              aria-label="More pages"
            >
              
              <span className="p-1.5 rounded-full">
                <Ellipsis className="w-5 h-5 text-content-muted" />
              </span>
              <span className="text-[10px] font-medium text-content-faint">More</span>
            </button>
          </li>
        </ul>
      </nav>

      <MoreSheet isOpen={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
};

export default BottomNav;
