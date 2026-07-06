import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

const Button = ({ children, variant = 'primary', className = '', ...props }) => (
  <motion.button
    whileTap={{ scale: 0.96 }}
    className={cn(variant === 'primary' ? 'btn-primary' : 'btn-secondary', className)}
    {...props}
  >
    {children}
  </motion.button>
);

export default Button;
