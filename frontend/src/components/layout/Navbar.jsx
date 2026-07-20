import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Heart, Mail, Bell } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSearch } from "../../hooks/useSearch.js";
import { useNotificationItems } from "../../hooks/useNotifications.js";
import { useUnreadLetterCount } from "../../hooks/useLetters.js";
import { useAuthStore } from "../../stores/authStore.js";
import { NAV_ITEMS } from "../../constants/navigation.js";
import NotificationsSheet from "./NotificationsSheet.jsx";
import { imgAvatar } from "../../utils/cloudinary.js";

const SECTION_ROUTES = {
  memories: "/us",
  timeline: "/timeline",
  letters: "/letters",
  songs: "/us",
};

const pageTitle = (pathname) => {
  if (pathname === "/") return "Ourverse";
  return NAV_ITEMS.find((i) => i.path === pathname)?.label || "Ourverse";
};

const pageDescription = (pathname) => {
  if (pathname === "/") return "Wayne & Cha";
  return NAV_ITEMS.find((i) => i.path === pathname)?.description || "Wayne & Cha";
};

const Navbar = () => {
  const [query, setQuery] = useState("");
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { data } = useSearch(query);
  const { items: notifications } = useNotificationItems();
  const { data: unreadLetters = 0 } = useUnreadLetterCount();
  const user = useAuthStore((s) => s.user);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const hasResults = data && Object.values(data).some((arr) => arr.length > 0);
  const unread = (notifications || []).filter((n) => !n.isRead).length;

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  const handleTitleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <header className="sticky top-0 z-40 navbar border-b-2 border-line px-3 py-2.5 flex items-center justify-between gap-2">
      <div onClick={handleTitleClick} className="flex cursor-pointer flex-col items-left min-w-0">
        <motion.span
          key={`title-${pathname}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-lg text-gradient truncate"
        >
          {pageTitle(pathname)}
        </motion.span>
        <motion.span
          key={`desc-${pathname}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-content-muted text-xs"
        >
          {pageDescription(pathname)}
        </motion.span>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        {/* <button
          onClick={() => setSearchOpen((v) => !v)}
          className="p-2 rounded-full hover:bg-accent/15"
          aria-label="Search"
        >
          {isSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </button> */}

        <Link
          to="/letters"
          aria-label={unreadLetters > 0 ? `Letters, ${unreadLetters} unread` : "Letters"}
          className="icon-btn relative"
        >
          <Mail className="w-5 h-5" />
          {unreadLetters > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-accent text-ink text-[9px] font-bold grid place-items-center border border-line"
            >
              {unreadLetters > 9 ? "9+" : unreadLetters}
            </motion.span>
          )}
        </Link>

        <button
          onClick={() => setNotifOpen(true)}
          className="icon-btn relative"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="w-5 h-5" />
          {unread > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-accent text-ink text-[9px] font-bold grid place-items-center border border-line"
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </button>

        <button
          onClick={() => navigate("/settings")}
          aria-label="Settings and profile"
          className="ml-1 rounded-full outline-none transition-transform duration-200 ease-out-soft hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="w-8 h-8 rounded-full overflow-hidden bg-gradient-dreamy border-2 border-line text-ink text-xs font-bold grid place-items-center">
            {user?.avatar ? (
              <img
                src={imgAvatar(user.avatar, 64)}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.[0]
            )}
          </span>
        </button>
      </div>

      <NotificationsSheet isOpen={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 p-4 glass border-b border-line/40 dark:border-white/10"
          >
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search our universe..."
              className="input-field"
            />
            {hasResults && (
              <div className="mt-3 max-h-64 overflow-y-auto text-sm space-y-2">
                {Object.entries(data).map(([key, arr]) =>
                  arr.length > 0 ? (
                    <div key={key}>
                      <p className="text-xs uppercase tracking-wide text-content-faint mb-1">
                        {key}
                      </p>
                      {arr.slice(0, 3).map((item) => (
                        <Link
                          key={item._id}
                          to={SECTION_ROUTES[key] || "/"}
                          onClick={closeSearch}
                          className="block truncate py-1 rounded-lg px-2 -mx-2 hover:bg-accent/10 transition"
                        >
                          {item.title}
                        </Link>
                      ))}
                    </div>
                  ) : null,
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence> */}
    </header>
  );
};

export default Navbar;
