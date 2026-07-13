import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Lock, User, Eye, EyeOff } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useLogin } from '../hooks/useAuth.js';
import { useAuthStore } from '../stores/authStore.js';
import FormField from '../components/common/FormField.jsx';
import { useFormValidation, required } from '../hooks/useFormValidation.js';
import CosmicBackground from '../components/layout/CosmicBackground.jsx';

const Login = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  const { errors, validate, clearError } = useFormValidation({
    username: [required('Enter your username')],
    password: [required('Enter your password')],
  });

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    login.mutate(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 relative overflow-hidden">
      {/* <CosmicBackground /> */}
      <div
        className="absolute inset-0 bg-grid-paper opacity-70 dark:opacity-25"
        style={{ backgroundSize: "44px 44px" }}
      />
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-ink/25 dark:text-star/50"
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
          animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.2, 0.8] }}
          transition={{ repeat: Infinity, duration: 3 + (i % 4), delay: i * 0.3 }}
        >
          ✦
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md card-cosmic p-8"
      >
        <div className="flex flex-col items-center mb-6">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <Heart className="w-12 h-12 text-accent fill-accent" />
          </motion.div>
          <h1 className="font-display text-3xl mt-3 text-gradient">Ourverse</h1>
          <p className="text-content-muted text-sm mt-1">
            A private galaxy for just the two of us
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField error={errors.username}>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-content-faint" />
              <input
                value={form.username}
                onChange={(e) => {
                  setForm((f) => ({ ...f, username: e.target.value }));
                  clearError("username");
                }}
                placeholder="Username"
                className="input-field pl-10"
                autoComplete="username"
              />
            </div>
          </FormField>
          <FormField error={errors.password}>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-content-faint" />
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, password: e.target.value }));
                  clearError("password");
                }}
                placeholder="Password"
                className="input-field pl-10 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-content-faint"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </FormField>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={login.isPending}
            className="btn-primary w-full !py-3 mt-2"
          >
            {login.isPending ? "Opening the gate..." : "Enter Ourverse"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
