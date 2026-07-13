import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';
import Navbar from './Navbar.jsx';
import CosmicBackground from './CosmicBackground.jsx';
import InstallPrompt from '../common/InstallPrompt.jsx';
import HeartsOverlay from '../common/HeartsOverlay.jsx';
import WelcomeTour from '../onboarding/WelcomeTour.jsx';
import { usePush } from '../../hooks/usePush.js';
import { useAuthStore } from '../../stores/authStore.js';
import { useTourStore } from '../../stores/tourStore.js';

// Mobile-first shell: one phone-shaped column, centered. On wide screens the
// aurora fills the margins and the column reads as the app.
const AppLayout = () => {
  const { supported, permission, subscribe } = usePush();
  const userId = useAuthStore((s) => s.user?._id);
  const seen = useTourStore((s) => s.seen);
  const openTour = useTourStore((s) => s.open);

  // Keep the server's push subscription fresh whenever notifications are already
  // granted (endpoints rotate; this re-registers silently on each app open).
  useEffect(() => {
    if (supported && permission === 'granted') subscribe({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported, permission]);

  // Show the welcome tour once, the first time a user reaches the app.
  useEffect(() => {
    if (userId && !seen[userId]) openTour();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <div className="min-h-screen">
      <CosmicBackground />
      <div className="relative mx-auto w-full max-w-md min-h-screen flex flex-col sm:border-x-2 sm:border-line/60 sm:bg-surface/30">
        <Navbar />
        <main className="flex-1 pb-24">
          <Outlet />
        </main>
        <BottomNav />
      </div>
      <InstallPrompt />
      <HeartsOverlay />
      <WelcomeTour />
    </div>
  );
};

export default AppLayout;
