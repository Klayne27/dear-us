import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSearch } from '../../hooks/useSearch.js';

const SECTION_ROUTES = {
  memories: '/memories',
  timeline: '/timeline',
  letters: '/letters',
  songs: '/songs',
  polaroids: '/polaroid-wall',
};

const Navbar = () => {
  const [query, setQuery] = useState('');
  const [isSearchOpen, setSearchOpen] = useState(false);
  const { data } = useSearch(query);

  const hasResults = data && Object.values(data).some((arr) => arr.length > 0);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <header className="lg:hidden sticky top-0 z-40 glass border-b border-line/40 dark:border-white/10 px-4 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2">
        <Heart className="w-6 h-6 text-accent fill-accent" />
        <span className="font-display text-lg text-gradient">Our Universe</span>
      </Link>
      <button
        onClick={() => setSearchOpen((v) => !v)}
        className="p-2 rounded-full hover:bg-accent/15"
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
                      <p className="text-xs uppercase tracking-wide text-content-faint mb-1">{key}</p>
                      {arr.slice(0, 3).map((item) => (
                        <Link
                          key={item._id}
                          to={SECTION_ROUTES[key] || '/'}
                          onClick={closeSearch}
                          className="block truncate py-1 rounded-lg px-2 -mx-2 hover:bg-accent/10 transition"
                        >
                          {item.title}
                        </Link>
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
