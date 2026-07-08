import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import BottomNav from './BottomNav.jsx';
import Navbar from './Navbar.jsx';
import CosmicBackground from './CosmicBackground.jsx';

const AppLayout = () => (
  <div className="flex min-h-screen">
    <CosmicBackground />
    <Sidebar />
    <div className="flex-1 flex flex-col min-w-0">
      <Navbar />
      <main className="flex-1 pb-24 lg:pb-0">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  </div>
);

export default AppLayout;
