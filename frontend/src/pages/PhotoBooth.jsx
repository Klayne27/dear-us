import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Camera, Users, Heart, Download, Trash2, Film, Sparkles,
} from 'lucide-react';
import { format } from 'date-fns';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import MediaLightbox from '../components/common/MediaLightbox.jsx';
import CameraBooth from '../components/booth/CameraBooth.jsx';
import StripEditor from '../components/booth/StripEditor.jsx';
import { TEMPLATES } from '../components/booth/templates.js';
import { FILTERS } from '../components/booth/filters.js';
import { useStrips, useDeleteStrip, useToggleFavoriteStrip } from '../hooks/useStrips.js';
import { imgCard } from '../utils/cloudinary.js';

const newBoothCode = () =>
  Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

const downloadStrip = async (strip) => {
  try {
    const blob = await (await fetch(strip.imageUrl)).blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `our-universe-strip-${strip._id}.png`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    window.open(strip.imageUrl, '_blank');
  }
};

const StripCard = ({ strip, onDelete, onToggleFavorite, onView }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className=" p-3">
    <button
      type="button"
      onClick={onView}
      className="block w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-accent"
      aria-label="View strip"
    >
      <img src={imgCard(strip.imageUrl, 600)} alt="Photo strip" loading="lazy" className="w-full object-cover hover:scale-[1.02] transition-transform" />
    </button>
    <div className="mt-2.5 flex flex-col items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs font-medium truncate">
          {TEMPLATES[strip.template]?.label || strip.template}
          {strip.isShared && <span className="text-accent"> · shared</span>}
        </p>
        <p className="text-[10px] text-content-faint flex items-center justify-center">
          {format(new Date(strip.createdAt), 'MMM d, yyyy')}
        </p>
      </div>
      <div className="flex shrink-0">
        {/* <button onClick={() => onToggleFavorite(strip._id)} aria-label="Favorite" className="p-1.5 rounded-full hover:bg-accent/15">
          <Heart className={`w-4 h-4 ${strip.isFavorite ? 'fill-accent text-accent' : 'text-content-faint'}`} />
        </button> */}
        <button onClick={() => downloadStrip(strip)} aria-label="Download" className="p-1.5 rounded-full hover:bg-accent/15 text-content-faint">
          <Download className="w-4 h-4" />
        </button>
        <button onClick={() => onDelete(strip._id)} aria-label="Delete" className="p-1.5 rounded-full hover:bg-red-400/10 text-content-faint hover:text-red-400">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  </motion.div>
);

const PhotoBooth = () => {
  const navigate = useNavigate();
  const { data: strips, isLoading } = useStrips();
  const deleteStrip = useDeleteStrip();
  const toggleFavorite = useToggleFavoriteStrip();

  const [view, setView] = useState('home'); // home | camera | editor
  const [photos, setPhotos] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [viewer, setViewer] = useState(null);

  const createSharedBooth = () => {
    const code = newBoothCode();
    toast('Booth created — send your partner the invite link 💌', { icon: '📸' });
    navigate(`/booth/${code}`);
  };

  if (view === 'camera') {
    return (
      <div className="page-container">
        <CameraBooth
          onCancel={() => setView('home')}
          onComplete={(shots) => {
            setPhotos(shots);
            setView('editor');
          }}
        />
      </div>
    );
  }

  if (view === 'editor') {
    return (
      <div className="page-container">
        <StripEditor
          photos={photos}
          columns={1}
          onBack={() => setView('camera')}
          onSaved={() => setView('home')}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="grid grid-cols-2 gap-3 mb-8">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setView("camera")}
          className="card-cosmic p-5 flex flex-col items-center gap-2 text-center hover:-translate-y-0.5 transition-transform"
        >
          <span className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-accent-2 grid place-items-center text-white shadow-glow-accent">
            <Camera className="w-6 h-6" />
          </span>
          <span className="font-display">Start Booth</span>
          <span className="text-xs text-content-faint">Solo session, 3 photos</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={createSharedBooth}
          className="card-cosmic p-5 flex flex-col items-center gap-2 text-center hover:-translate-y-0.5 transition-transform"
        >
          <span className="w-12 h-12 rounded-full bg-gradient-to-br from-pastel-blue-dark to-accent-2 grid place-items-center text-white shadow-glow-accent">
            <Users className="w-6 h-6" />
          </span>
          <span className="font-display">Shared Booth</span>
          <span className="text-xs text-content-faint">Together, from anywhere</span>
        </motion.button>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-accent" />
        <h3 className="font-display text-lg">Our Gallery</h3>
      </div>

      {isLoading ? (
        <Loader label="Developing our strips..." />
      ) : !strips?.length ? (
        <EmptyState
          icon={Film }
          title="No strips yet"
          subtitle="Start the booth and strike a pose."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {strips.map((strip) => (
            <StripCard
              key={strip._id}
              strip={strip}
              onDelete={setDeleteId}
              onToggleFavorite={(id) => toggleFavorite.mutate(id)}
              onView={() => setViewer(strip)}
            />
          ))}
        </div>
      )}

      <MediaLightbox
        items={
          viewer
            ? [
                {
                  type: "image",
                  src: viewer.imageUrl,
                  caption: TEMPLATES[viewer.template]?.label,
                },
              ]
            : []
        }
        index={viewer ? 0 : null}
        onClose={() => setViewer(null)}
        onIndexChange={() => {}}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteStrip.mutate(deleteId)}
        description="This strip will be deleted from the gallery forever."
      />
    </div>
  );
};

export default PhotoBooth;
