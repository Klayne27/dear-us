import { useState } from 'react';
import { motion } from 'framer-motion';
import { Hand, Check } from 'lucide-react';

// Compact icon button that sits beside the heart on an idea card. Fires the
// nudge, then flips to a check for a few seconds so it can't be spammed.
const NudgeButton = ({ partnerName, onNudge, className = '' }) => {
  const [nudged, setNudged] = useState(false);

  const handle = (e) => {
    e.stopPropagation();
    if (nudged) return;
    onNudge();
    setNudged(true);
    setTimeout(() => setNudged(false), 5000);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={handle}
      disabled={nudged}
      aria-label={nudged ? 'Nudged' : `Nudge ${partnerName || 'your partner'} to heart this`}
      title={nudged ? 'Nudged' : `Nudge ${partnerName || 'your partner'} to heart this`}
      className={`w-9 h-9 grid place-items-center rounded-full border-2 border-line bg-butter text-ink transition-all duration-150 ease-out-soft hover:-translate-y-0.5 hover:shadow-soft active:scale-90 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none ${className}`}
    >
      {nudged ? <Check className="w-4 h-4" /> : <Hand className="w-4 h-4" />}
    </motion.button>
  );
};

export default NudgeButton;
