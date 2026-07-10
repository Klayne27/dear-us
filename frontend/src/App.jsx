import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes.jsx';
import { useThemeStore, applyAccent } from './stores/themeStore.js';
import { useAuthStore } from './stores/authStore.js';
import { SocketProvider } from './context/SocketContext.jsx';

const App = () => {
  const theme = useThemeStore((s) => s.theme);
  const accentColor = useThemeStore((s) => s.accentColor);
  const setAccentColor = useThemeStore((s) => s.setAccentColor);
  const serverAccent = useAuthStore((s) => s.user?.accentColor);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  useEffect(() => {
    if (serverAccent && serverAccent !== '#f4a8c1' && serverAccent !== accentColor) {
      setAccentColor(serverAccent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverAccent]);

  return (
    <BrowserRouter>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgb(var(--surface-2) / 0.95)',
            color: 'rgb(var(--content))',
            border: '1px solid rgb(var(--line) / 0.4)',
            borderRadius: '999px',
            fontSize: '0.875rem',
          },
        }}
      />
    </BrowserRouter>
  );
};

export default App;
