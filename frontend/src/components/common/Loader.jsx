import { motion } from 'framer-motion';

const Loader = ({ label = 'Loading our moments...' }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-16">
    <motion.div
      className="w-12 h-12 rounded-full border-4 border-accent/30 border-t-accent"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
    />
    <p className="text-sm text-content-muted">{label}</p>
  </div>
);

export default Loader;
