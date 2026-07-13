import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Pin } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import MediaLightbox from '../components/common/MediaLightbox.jsx';
import { TEMPLATES } from '../components/booth/templates.js';
import { useStripItems } from '../hooks/useStrips.js';
import InfiniteSentinel from '../components/common/InfiniteSentinel.jsx';
import { imgCard } from '../utils/cloudinary.js';

// Deterministic per-slot styling so the board looks hand-pinned but doesn't
// reshuffle between visits.
const TILTS = [-2.4, 1.6, -1.2, 2.2, -1.8, 1.1, 2.6, -2];
const PIN_COLORS = ['bg-accent', 'bg-butter', 'bg-pastel-blue-dark', 'bg-lavender-dark'];
const PIN_LEFTS = ['42%', '55%', '48%', '60%', '38%', '52%'];

const PinnedStrip = ({ strip, index, onView }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85, rotate: 0 }}
    animate={{ opacity: 1, scale: 1, rotate: TILTS[index % TILTS.length] }}
    transition={{ delay: Math.min(index * 0.05, 0.6), type: 'spring', stiffness: 260, damping: 20 }}
    className="relative break-inside-avoid mb-2.5"
  >
    {/* pushpin */}
    <span
      aria-hidden
      className={`absolute -top-1.5 z-10 w-3.5 h-3.5 rounded-full border-2 border-line shadow-press ${
        PIN_COLORS[index % PIN_COLORS.length]
      }`}
      style={{ left: PIN_LEFTS[index % PIN_LEFTS.length] }}
    />
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onView}
      aria-label="View strip"
      className="block w-full border-2 border-line shadow-soft bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <img
        src={imgCard(strip.imageUrl, 400)}
        alt="Photo strip"
        loading="lazy"
        draggable={false}
        className="w-full block"
      />
    </motion.button>
  </motion.div>
);

const StripWall = () => {
  const navigate = useNavigate();
  const stripsQuery = useStripItems();
  const { items: strips, isLoading } = stripsQuery;
  const [viewerIndex, setViewerIndex] = useState(null);

  const items = (strips || []).map((s) => ({
    type: 'image',
    src: s.imageUrl,
    // caption: TEMPLATES[s.template]?.label || s.template,
  }));

  return (
    <div className="page-container">
      <PageHeader
        title="Strip Wall"
        subtitle="Every session, pinned up together"
        action={
          <button onClick={() => navigate('/booth')} className="btn-secondary !py-2 !px-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Booth
          </button>
        }
      />

      {isLoading ? (
        <div className="rounded-2xl border-2 border-line bg-surface-2 bg-grid-paper shadow-soft p-3">
          <div className="columns-2 gap-2.5">
            {[380, 300, 320, 360].map((h, i) => (
              <div key={i} className="skeleton break-inside-avoid mb-2.5" style={{ height: h }} />
            ))}
          </div>
        </div>
      ) : !strips?.length ? (
        <EmptyState
          icon={Pin}
          title="The wall is empty"
          subtitle="Take a booth session and your strips will show up pinned here."
          action={
            <button onClick={() => navigate('/booth')} className="btn-primary mt-2">
              Start a session
            </button>
          }
        />
      ) : (
        <div className="rounded-2xl border-2 border-line bg-surface-2 bg-grid-paper shadow-soft p-3 pt-4">
          <div className={`${strips.length >= 9 ? 'columns-3' : 'columns-2'} gap-2.5`}>
            {strips.map((strip, i) => (
              <PinnedStrip key={strip._id} strip={strip} index={i} onView={() => setViewerIndex(i)} />
            ))}
          </div>
          <InfiniteSentinel query={stripsQuery} />
        </div>
      )}

      <MediaLightbox
        items={items}
        index={viewerIndex}
        onClose={() => setViewerIndex(null)}
        onIndexChange={setViewerIndex}
      />
    </div>
  );
};

export default StripWall;
