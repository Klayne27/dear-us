import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

const Unauthorized = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
    <Lock className="w-16 h-16 text-pastel-pink-dark" />
    <h1 className="font-display text-3xl">This universe is private</h1>
    <p className="text-ink/60 dark:text-white/50">Only the two of us are allowed in here.</p>
    <Link to="/login" className="btn-primary mt-2">Go to login</Link>
  </div>
);

export default Unauthorized;
