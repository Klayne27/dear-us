import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartCrack } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
    <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
      <HeartCrack className="w-16 h-16 text-pastel-pink-dark" />
    </motion.div>
    <h1 className="font-display text-4xl">404</h1>
    <p className="text-ink/60 dark:text-white/50">This page drifted off into another universe.</p>
    <Link to="/" className="btn-primary mt-2">Take me home</Link>
  </div>
);

export default NotFound;
