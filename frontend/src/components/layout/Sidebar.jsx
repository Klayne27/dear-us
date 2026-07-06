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
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 p-6 glass border-r border-white/40 dark:border-white/10">
      <div className="flex items-center gap-2 mb-8">
        <Heart className="w-7 h-7 text-pastel-pink-dark fill-pastel-pink-dark" />
        <span className="font-display text-xl">Our Universe</span>
      </div>

      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors ${
                isActive ? 'text-white' : 'text-ink/70 dark:text-white/60 hover:bg-pastel-pink/15'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-pastel-pink-dark to-lavender-dark shadow-soft"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
                <span className="relative z-10 text-sm font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 border-t border-white/40 dark:border-white/10 space-y-2">
        <div className="flex items-center gap-2 px-2">
          <div className="w-9 h-9 rounded-full bg-gradient-dreamy flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : user?.name?.[0]}
          </div>
          <span className="text-sm font-medium truncate">{user?.name}</span>
        </div>
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-pastel-pink/15 transition"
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
