import { cn } from '../../utils/cn.js';

const Skeleton = ({ className = '' }) => (
  <div className={cn('animate-pulse rounded-xl bg-pastel-pink/20 dark:bg-white/10', className)} />
);

export default Skeleton;
