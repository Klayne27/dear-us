import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
};

const Button = ({ children, variant = 'primary', className = '', ...props }) => (
  <motion.button
    whileTap={{ scale: 0.96 }}
    className={cn(VARIANT_CLASS[variant] || 'btn-secondary', className)}
    {...props}
  >
    {children}
  </motion.button>
);

export default Button;
