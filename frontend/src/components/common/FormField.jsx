import { cloneElement } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

// Wraps a single form control with a label and an animated inline error.
const FormField = ({ label, error, children, className = '' }) => (
  <div className={className}>
    {label && <label className="block text-xs text-content-muted mb-1">{label}</label>}
    {/* no key here — remounting would drop focus from the wrapped input */}
    <motion.div
      animate={error ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
    >
      {cloneElement(children, {
        'aria-invalid': !!error,
        className: cn(children.props.className, error && '!border-danger/60 focus:!ring-danger/25'),
      })}
    </motion.div>
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: 4 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          className="text-xs text-danger overflow-hidden"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

export default FormField;
