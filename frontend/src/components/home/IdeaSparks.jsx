import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Lightbulb } from 'lucide-react';
import { useIdeas, useToggleLikeIdea } from '../../hooks/useIdeas.js';
import { useAuthStore } from '../../stores/authStore.js';

// Up to three still-open bucketlist ideas, surfaced on Home so the partner's
// pitches get seen (and hearted) without visiting the page. Hidden when
// there's nothing pending.
const IdeaSparks = () => {
  const { data: ideas, isLoading } = useIdeas();
  const currentUserId = useAuthStore((s) => s.user?._id);
  const toggleLike = useToggleLikeIdea(currentUserId);

  const pending = (ideas || [])
    .filter((i) => (i.likes?.length || 0) < 2)
    .slice(0, 3);

  if (isLoading || pending.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2 px-1">
        <p className="section-label">Bucketlist ideas</p>
        <Link
          to="/bucketlist"
          className="flex items-center gap-1 text-xs font-bold text-content underline underline-offset-2 transition-all duration-200 ease-out-soft hover:gap-1.5"
        >
          See all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {pending.map((idea, i) => {
          const mine = (idea.createdBy?._id || idea.createdBy) === currentUserId;
          const iLiked = idea.likes?.some((id) => String(id) === String(currentUserId));
          return (
            <motion.div
              key={idea._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card-cosmic p-3 flex items-center gap-3 transition-shadow duration-200 hover:shadow-lift"
            >
              <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 bg-pastel-blue text-ink border-2 border-line/70">
                <Lightbulb className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{idea.title}</p>
                <p className="text-[11px] text-content-faint truncate">
                  pitched by {mine ? 'you' : idea.createdBy?.name || 'your partner'}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => toggleLike.mutate(idea._id)}
                aria-label={iLiked ? 'Remove your heart' : 'Heart this idea'}
                aria-pressed={iLiked}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 border-line text-xs font-bold shrink-0 transition-all duration-150 ease-out-soft hover:-translate-y-0.5 hover:shadow-soft ${
                  iLiked ? 'bg-accent text-ink' : 'bg-surface-2 text-content'
                }`}
              >
                <Heart className={`w-4 h-4 ${iLiked ? 'fill-ink' : ''}`} />
                {idea.likes?.length || 0}/2
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default IdeaSparks;
