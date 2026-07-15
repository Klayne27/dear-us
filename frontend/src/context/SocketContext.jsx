import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore.js';

// The API lives at <origin>/api; the socket server is the same origin.
const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const SocketContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext);

// Which content query a notification type should refresh, so the partner's
// new entry appears without a reload.
const TYPE_QUERY_KEYS = {
  timeline: ['timeline'],
  memory: ['memories'],
  polaroid: ['polaroids'],
  strip: ['strips'],
  letter: ['letters'],
  voiceNote: ['voiceNotes'],
  event: ['events'],
  idea: ['ideas'],
  bucketlist: ['ideas'],
  nudge: ['ideas'],
};

const TYPE_VERBS = {
  timeline: 'added a milestone',
  memory: 'added a memory',
  polaroid: 'pinned a polaroid',
  strip: 'saved a photo-booth strip',
  letter: 'sent you a letter',
  voiceNote: 'left a voice note',
  event: 'added a plan to the calendar',
  idea: 'pitched a new idea',
  bucketlist: 'sealed an idea into your bucketlist',
  nudge: 'nudged you to heart an idea',
  hearts: 'sent you hearts 💗',
};

export const SocketProvider = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  const qc = useQueryClient();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      return undefined;
    }

    const s = io(SOCKET_URL, { auth: { token } });

    s.on('notification:new', (notification) => {
      // Badge + sheet update instantly: prepend into the first page of the
      // infinite notifications cache.
      qc.setQueryData(['notifications'], (old) => {
        if (!old?.pages?.length) return old;
        const [first, ...rest] = old.pages;
        return {
          ...old,
          pages: [{ ...first, items: [notification, ...(first.items || [])] }, ...rest],
        };
      });

      // Pull in the new content itself (and the home stats).
      const key = TYPE_QUERY_KEYS[notification.type];
      if (key) qc.invalidateQueries({ queryKey: key });
      // A freshly received letter bumps the unread-letters badge.
      if (notification.type === 'letter') qc.invalidateQueries({ queryKey: ['letters-unread'] });
      qc.invalidateQueries({ queryKey: ['stats'] });

      toast(
        `${notification.actor?.name || 'Your partner'} ${TYPE_VERBS[notification.type] || 'did something sweet'}`,
        { icon: '🔔' }
      );
    });

    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [token, qc]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};
