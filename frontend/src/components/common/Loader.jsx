import { motion } from 'framer-motion';

const Loader = ({ label = 'Loading our moments...' }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-16">
    <div className="relative w-14 h-14">
      <motion.div
        className="absolute inset-0 rounded-full border-[3px] border-accent/20 border-t-accent"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      />
      <motion.div
        className="absolute inset-2 rounded-full border-[3px] border-accent-2/20 border-b-accent-2"
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
      />
      <motion.span
        className="absolute inset-0 grid place-items-center text-accent text-xs"
        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        aria-hidden
      >
        ✦
      </motion.span>
    </div>
    <p className="text-sm text-content-muted">{label}</p>
  </div>
);

export default Loader;
