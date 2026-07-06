import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NAV_ITEMS } from '../../constants/navigation.js';

const primaryItems = NAV_ITEMS.slice(0, 5);

const BottomNav = () => (
  <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/40 dark:border-white/10 px-2 py-2 pb-[env(safe-area-inset-bottom)]">
    <ul className="flex justify-between">
      {primaryItems.map(({ label, path, icon: Icon }) => (
        <li key={path} className="flex-1">
          <NavLink
            to={path}
            end={path === '/'}
            className="flex flex-col items-center gap-1 py-1.5"
          >
            {({ isActive }) => (
              <>
                <motion.div
                  animate={{ scale: isActive ? 1.15 : 1 }}
                  className={`p-1.5 rounded-full ${isActive ? 'bg-gradient-to-r from-pastel-pink-dark to-lavender-dark' : ''}`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-ink/60 dark:text-white/50'}`} />
                </motion.div>
                <span className={`text-[10px] font-medium ${isActive ? 'text-pastel-pink-dark' : 'text-ink/50 dark:text-white/40'}`}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default BottomNav;
