import { motion } from 'framer-motion';

const PageHeader = ({ title, subtitle, action }) => (
  <motion.div
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-wrap items-center justify-between gap-4 mb-8"
  >
    <div>
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
      {subtitle && <p className="text-ink/60 dark:text-white/50 mt-1">{subtitle}</p>}
    </div>
    {action}
  </motion.div>
);

export default PageHeader;
