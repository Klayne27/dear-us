import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

const Unauthorized = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
    <Lock className="w-16 h-16 text-accent animate-float" />
    <h1 className="font-display text-3xl text-gradient">This universe is private</h1>
    <p className="text-content-muted">Only the two of us are allowed in here.</p>
    <Link to="/login" className="btn-primary mt-2">Go to login</Link>
  </div>
);

export default Unauthorized;
