import { motion } from 'framer-motion';

const EmptyState = ({ icon: Icon, title, subtitle, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center text-center gap-3 py-16 px-6"
  >
    {Icon && (
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="relative w-16 h-16 rounded-full bg-accent border-2 border-line shadow-soft flex items-center justify-center"
      >
        <Icon className="w-8 h-8 text-ink" />
        <span aria-hidden className="absolute -top-1 -right-1 text-content text-sm animate-twinkle">✦</span>
      </motion.div>
    )}
    <h3 className="font-display text-xl mt-1">{title}</h3>
    {subtitle && <p className="text-sm text-content-muted max-w-sm">{subtitle}</p>}
    {action}
  </motion.div>
);

export default EmptyState;
