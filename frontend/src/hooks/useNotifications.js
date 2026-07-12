import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import * as service from '../services/notificationService.js';
import { useOptimisticMutation } from './optimistic.js';

const PAGE_SIZE = 30;

// Real-time delivery comes over the socket (see context/SocketContext.jsx);
// this slow poll is only a safety net for dropped connections. Pages of 30,
// pulled in as the sheet's sentinel scrolls into view.
export const useNotifications = () =>
  useInfiniteQuery({
    queryKey: ['notifications'],
    queryFn: ({ pageParam = 1 }) =>
      service.fetchNotifications({ page: pageParam, limit: PAGE_SIZE }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    refetchInterval: 5 * 60 * 1000,
  });

// Flattens the infinite pages into one list (what most consumers want).
export const useNotificationItems = () => {
  const query = useNotifications();
  const items = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) || [],
    [query.data]
  );
  return { ...query, items };
};

export const useMarkAllNotificationsRead = () =>
  useOptimisticMutation({
    mutationFn: service.markAllRead,
    queryKey: ['notifications'],
    updater: (items) => items.map((n) => (n.isRead ? n : { ...n, isRead: true })),
  });
