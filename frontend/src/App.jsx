import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes.jsx';
import { useThemeStore } from './stores/themeStore.js';
import { SocketProvider } from './context/SocketContext.jsx';

const App = () => {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <BrowserRouter>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgb(var(--surface-2))',
            color: 'rgb(var(--content))',
            border: '2px solid rgb(var(--line))',
            borderRadius: '999px',
            boxShadow: '3px 3px 0 0 rgb(var(--shadow-ink))',
            fontSize: '0.875rem',
            fontWeight: 600,
          },
        }}
      />
    </BrowserRouter>
  );
};

export default App;
