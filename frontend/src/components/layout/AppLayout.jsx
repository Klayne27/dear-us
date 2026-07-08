import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';
import Navbar from './Navbar.jsx';
import CosmicBackground from './CosmicBackground.jsx';

// Mobile-first shell: one phone-shaped column, centered. On wide screens the
// aurora fills the margins and the column reads as the app.
const AppLayout = () => (
  <div className="min-h-screen">
    <CosmicBackground />
    <div className="relative mx-auto w-full max-w-md min-h-screen flex flex-col sm:border-x sm:border-line/40 dark:sm:border-white/10 sm:bg-surface/30 sm:shadow-soft">
      <Navbar />
      <main className="flex-1 pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  </div>
);

export default AppLayout;
