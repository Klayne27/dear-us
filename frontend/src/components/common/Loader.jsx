import { motion } from 'framer-motion';

const Loader = ({ label = 'Loading our moments...' }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-16">
    <motion.div
      className="w-12 h-12 rounded-full border-4 border-pastel-pink/40 border-t-pastel-pink-dark"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
    />
    <p className="text-sm text-ink/60 dark:text-white/50">{label}</p>
  </div>
);

export default Loader;
