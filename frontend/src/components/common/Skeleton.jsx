import { cn } from '../../utils/cn.js';

const Skeleton = ({ className = '' }) => (
  <div className={cn('skeleton', className)} />
);

export default Skeleton;
