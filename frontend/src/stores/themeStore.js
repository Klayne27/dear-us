import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const hexToChannels = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return full.match(/\w\w/g).map((c) => parseInt(c, 16)).join(' ');
};

export const applyAccent = (hex) => {
  if (!hex || !/^#[0-9a-fA-F]{3,8}$/.test(hex)) return;
  document.documentElement.style.setProperty('--accent', hexToChannels(hex));
};

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      accentColor: '#e8a1bd',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: next });
        document.documentElement.classList.toggle('dark', next === 'dark');
      },
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.classList.toggle('dark', theme === 'dark');
      },
      setAccentColor: (accentColor) => {
        set({ accentColor });
        applyAccent(accentColor);
      },
    }),
    {
      name: 'our-universe-theme',
      onRehydrateStorage: () => (state) => {
        if (state?.accentColor) applyAccent(state.accentColor);
      },
    }
  )
);
