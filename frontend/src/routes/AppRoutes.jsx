import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import ScrollToTop from '../components/common/ScrollToTop.jsx';
import Login from '../pages/Login.jsx';
import Home from '../pages/Home.jsx';
import Timeline from '../pages/Timeline.jsx';
import Us from '../pages/Us.jsx';
import Bucketlist from '../pages/Bucketlist.jsx';
import PhotoBooth from '../pages/PhotoBooth.jsx';
import BoothRoom from '../pages/BoothRoom.jsx';
import StripWall from '../pages/StripWall.jsx';
import Letters from '../pages/Letters.jsx';
import VoiceNotes from '../pages/VoiceNotes.jsx';
import Calendar from '../pages/Calendar.jsx';
import Settings from '../pages/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';
import Unauthorized from '../pages/Unauthorized.jsx';

const AppRoutes = () => {
  const navigate = useNavigate();

  // When a push notification is tapped, the service worker focuses this tab and
  // posts the target route — navigate there.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    const onMessage = (e) => {
      if (e.data?.type === 'notification-navigate' && e.data.url) navigate(e.data.url);
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [navigate]);

  return (
  <>
  <ScrollToTop />
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/unauthorized" element={<Unauthorized />} />

    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/us" element={<Us />} />
        <Route path="/bucketlist" element={<Bucketlist />} />
        {/* old bookmarks / notification links keep working */}
        <Route path="/memories" element={<Navigate to="/us" replace />} />
        <Route path="/songs" element={<Navigate to="/us" replace />} />
        <Route path="/booth" element={<PhotoBooth />} />
        {/* static segment outranks :code in v6 route ranking, but keep it first for clarity */}
        <Route path="/booth/wall" element={<StripWall />} />
        <Route path="/booth/:code" element={<BoothRoom />} />
        <Route path="/letters" element={<Letters />} />
        <Route path="/voice-notes" element={<VoiceNotes />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
  </>
  );
};

export default AppRoutes;
