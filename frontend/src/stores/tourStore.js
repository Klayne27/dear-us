import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Welcome tour visibility. `seen` (persisted, keyed by user id) records who has
// already been shown it, so it auto-opens exactly once per person; `isOpen` is
// transient and can also be flipped on from Settings to replay it anytime.
export const useTourStore = create(
  persist(
    (set) => ({
      seen: {}, // { [userId]: true }
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      markSeen: (userId) =>
        set((s) => ({
          isOpen: false,
          seen: userId ? { ...s.seen, [userId]: true } : s.seen,
        })),
    }),
    {
      name: 'ourverse-tour',
      partialize: (s) => ({ seen: s.seen }), // never persist isOpen
    }
  )
);
