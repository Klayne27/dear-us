import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Moon, Sun, LogOut } from 'lucide-react';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { useThemeStore } from '../../stores/themeStore.js';
import { useLogout } from '../../hooks/useAuth.js';
import { useAuthStore } from '../../stores/authStore.js';

const Sidebar = () => {
  const { theme, toggleTheme } = useThemeStore();
  const logout = useLogout();
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 p-6 glass border-r border-line/40 dark:border-white/10">
      <div className="flex items-center gap-2.5 mb-8">
        <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
          <Heart className="w-6 h-6 text-accent fill-accent" />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-accent-2 motion-reduce:hidden"
            style={{ '--orbit-r': '14px', animation: 'orbit 5s linear infinite' }}
          />
        </div>
        <span className="font-display text-xl text-gradient">Our Universe</span>
      </div>

      {/* constellation nav: a faint vertical line threads star nodes together */}
      <nav className="relative flex-1 flex flex-col gap-1 overflow-y-auto">
        <span
          aria-hidden
          className="absolute left-[13px] top-3 bottom-3 w-px bg-gradient-to-b from-accent/40 via-line/40 to-transparent dark:via-white/10"
        />
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `relative flex items-center gap-3 pl-8 pr-4 py-2.5 rounded-xl transition-colors ${
                isActive ? 'text-white' : 'text-content-muted hover:bg-accent/10'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-accent to-accent-2 shadow-soft"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span
                  aria-hidden
                  className={`absolute left-[10px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full z-10 transition-all ${
                    isActive ? 'bg-white shadow-glow-accent scale-125' : 'bg-content-faint'
                  }`}
                />
                <Icon className="w-5 h-5 relative z-10" />
                <span className="relative z-10 text-sm font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 border-t border-line/40 dark:border-white/10 space-y-2">
        <div className="flex items-center gap-2 px-2">
          <div className="w-9 h-9 rounded-full bg-gradient-dreamy flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : user?.name?.[0]}
          </div>
          <span className="text-sm font-medium truncate">{user?.name}</span>
        </div>
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-accent/10 transition"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
        <button
          onClick={() => logout.mutate()}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-400/10 transition"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
