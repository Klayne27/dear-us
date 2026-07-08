import { useQuery } from '@tanstack/react-query';
import * as service from '../services/notificationService.js';
import { useOptimisticMutation } from './optimistic.js';

// Poll every minute so the partner's activity shows up while the app is open.
export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: service.fetchNotifications,
    refetchInterval: 60 * 1000,
  });

export const useMarkAllNotificationsRead = () =>
  useOptimisticMutation({
    mutationFn: service.markAllRead,
    queryKey: ['notifications'],
    updater: (items) => items.map((n) => (n.isRead ? n : { ...n, isRead: true })),
  });
