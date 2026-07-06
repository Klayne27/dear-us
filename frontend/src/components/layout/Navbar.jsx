import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSearch } from '../../hooks/useSearch.js';
import { useThemeStore } from '../../stores/themeStore.js';

const Navbar = () => {
  const [query, setQuery] = useState('');
  const [isSearchOpen, setSearchOpen] = useState(false);
  const { data } = useSearch(query);
  const { theme } = useThemeStore();

  const hasResults = data && Object.values(data).some((arr) => arr.length > 0);

  return (
    <header className="lg:hidden sticky top-0 z-40 glass border-b border-white/40 dark:border-white/10 px-4 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2">
        <Heart className="w-6 h-6 text-pastel-pink-dark fill-pastel-pink-dark" />
        <span className="font-display text-lg">Our Universe</span>
      </Link>
      <button
        onClick={() => setSearchOpen((v) => !v)}
        className="p-2 rounded-full hover:bg-pastel-pink/15"
        aria-label="Search"
      >
        {isSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 p-4 glass border-b border-white/40 dark:border-white/10"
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
                      <p className="text-xs uppercase tracking-wide text-ink/40 mb-1">{key}</p>
                      {arr.slice(0, 3).map((item) => (
                        <p key={item._id} className="truncate py-1">{item.title}</p>
                      ))}
                    </div>
                  ) : null
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
