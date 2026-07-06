import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import Login from '../pages/Login.jsx';
import Home from '../pages/Home.jsx';
import Timeline from '../pages/Timeline.jsx';
import Memories from '../pages/Memories.jsx';
import PolaroidWall from '../pages/PolaroidWall.jsx';
import MapPage from '../pages/MapPage.jsx';
import Letters from '../pages/Letters.jsx';
import VoiceNotes from '../pages/VoiceNotes.jsx';
import Songs from '../pages/Songs.jsx';
import Dreams from '../pages/Dreams.jsx';
import Settings from '../pages/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';
import Unauthorized from '../pages/Unauthorized.jsx';

const AppRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/memories" element={<Memories />} />
            <Route path="/polaroid-wall" element={<PolaroidWall />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/letters" element={<Letters />} />
            <Route path="/voice-notes" element={<VoiceNotes />} />
            <Route path="/songs" element={<Songs />} />
            <Route path="/dreams" element={<Dreams />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;
