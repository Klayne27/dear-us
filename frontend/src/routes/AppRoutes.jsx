import { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import Login from '../pages/Login.jsx';
import Home from '../pages/Home.jsx';
import Timeline from '../pages/Timeline.jsx';
import Memories from '../pages/Memories.jsx';
import PhotoBooth from '../pages/PhotoBooth.jsx';
import BoothRoom from '../pages/BoothRoom.jsx';
import Letters from '../pages/Letters.jsx';
import VoiceNotes from '../pages/VoiceNotes.jsx';
import Songs from '../pages/Songs.jsx';
import Calendar from '../pages/Calendar.jsx';
import Settings from '../pages/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';
import Unauthorized from '../pages/Unauthorized.jsx';

// Note: no AnimatePresence around Routes. Pages animate themselves in on
// mount (initial/animate) and none define exit animations, so a mode="wait"
// wrapper only added a failure mode where a re-render mid-swap (e.g. a theme
// toggle) left the old page stuck on screen. It also remounted the whole
// AppLayout on every navigation, restarting the background and killing the
// sidebar's layoutId transition.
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
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/unauthorized" element={<Unauthorized />} />

    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/memories" element={<Memories />} />
        <Route path="/booth" element={<PhotoBooth />} />
        <Route path="/booth/:code" element={<BoothRoom />} />
        <Route path="/letters" element={<Letters />} />
        <Route path="/voice-notes" element={<VoiceNotes />} />
        <Route path="/songs" element={<Songs />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
  );
};

export default AppRoutes;
