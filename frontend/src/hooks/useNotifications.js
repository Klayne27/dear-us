import { useQuery } from '@tanstack/react-query';
import * as service from '../services/notificationService.js';
import { useOptimisticMutation } from './optimistic.js';

// Real-time delivery comes over the socket (see context/SocketContext.jsx);
// this slow poll is only a safety net for dropped connections.
export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: service.fetchNotifications,
    refetchInterval: 5 * 60 * 1000,
  });

export const useMarkAllNotificationsRead = () =>
  useOptimisticMutation({
    mutationFn: service.markAllRead,
    queryKey: ['notifications'],
    updater: (items) => items.map((n) => (n.isRead ? n : { ...n, isRead: true })),
  });
