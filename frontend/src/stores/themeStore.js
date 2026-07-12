import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// The accent palette is fixed by the design system (styles/index.css tokens);
// only the light/dark theme is user-configurable.
export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: next });
        document.documentElement.classList.toggle('dark', next === 'dark');
      },
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.classList.toggle('dark', theme === 'dark');
      },
    }),
    {
      name: 'our-universe-theme',
    }
  )
);
