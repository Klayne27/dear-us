import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import * as service from '../services/letterService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, toggleField, removeById, mapCache } from './optimistic.js';
import { useAuthStore } from '../stores/authStore.js';

const PAGE_SIZE = 30;
const UNREAD_KEY = ['letters-unread'];

// Whether a letter is still sealed for a given user: a received (not mine),
// sent (not draft) letter they haven't opened. Shared by the page + optimism.
export const isLetterUnread = (letter, userId) =>
  !!letter &&
  !letter.isDraft &&
  (letter.author?._id || letter.author) !== userId &&
  !(letter.readBy || []).some((id) => (id?._id || id) === userId);

// Pages of 30 (same pattern as notifications); pinned letters sort first.
export const useLetters = () =>
  useInfiniteQuery({
    queryKey: ['letters'],
    queryFn: ({ pageParam = 1 }) => service.fetchLetters({ page: pageParam, limit: PAGE_SIZE }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

// Flattens the infinite pages into one list (what most consumers want).
export const useLetterItems = () => {
  const query = useLetters();
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) || [], [query.data]);
  return { ...query, items };
};

export const useLetter = (id) => useQuery({ queryKey: ['letter', id], queryFn: () => service.fetchLetter(id), enabled: !!id });

// mirrors the server sort ({ isPinned: -1, sentAt: -1 }) so an optimistic pin
// moves the card where it will land after the refetch
const pinnedFirst = (a, b) => (b.isPinned - a.isPinned) || (new Date(b.sentAt) - new Date(a.sentAt));

export const useCreateLetter = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createLetter,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['letters'] }); toast.success('Letter sealed with love 💌'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateLetter = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updateLetter,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['letters'] }); toast.success('Letter updated'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteLetter = () =>
  useOptimisticMutation({
    mutationFn: service.deleteLetter,
    queryKey: ['letters'],
    updater: removeById,
    invalidateKeys: [UNREAD_KEY], // deleting an unopened letter should drop the badge
    successMessage: 'Letter deleted',
  });

// Count of received letters the current user hasn't opened (drives the navbar badge).
export const useUnreadLetterCount = () =>
  useQuery({ queryKey: UNREAD_KEY, queryFn: service.fetchUnreadLetterCount });

// Open a letter: break its seal for me. Optimistic so the seal + badge update
// instantly; the server call is idempotent ($addToSet).
export const useMarkLetterRead = () => {
  const qc = useQueryClient();
  const myId = useAuthStore((s) => s.user?._id);
  return useMutation({
    mutationFn: service.markLetterRead,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['letters'] });
      await qc.cancelQueries({ queryKey: UNREAD_KEY });
      const snapshots = qc.getQueriesData({ queryKey: ['letters'] });
      const prevCount = qc.getQueryData(UNREAD_KEY);
      qc.setQueriesData({ queryKey: ['letters'] }, (old) =>
        mapCache(old, (items) =>
          items.map((l) =>
            l._id === id && !(l.readBy || []).some((u) => (u?._id || u) === myId)
              ? { ...l, readBy: [...(l.readBy || []), myId] }
              : l
          )
        )
      );
      if (typeof prevCount === 'number') qc.setQueryData(UNREAD_KEY, Math.max(0, prevCount - 1));
      return { snapshots, prevCount };
    },
    onError: (_e, _id, ctx) => {
      ctx?.snapshots?.forEach(([key, data]) => qc.setQueryData(key, data));
      if (ctx?.prevCount !== undefined) qc.setQueryData(UNREAD_KEY, ctx.prevCount);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['letters'] });
      qc.invalidateQueries({ queryKey: UNREAD_KEY });
    },
  });
};

export const useToggleFavoriteLetter = () =>
  useOptimisticMutation({
    mutationFn: service.toggleFavoriteLetter,
    queryKey: ['letters'],
    updater: toggleField('isFavorite'),
  });

export const useTogglePinLetter = () =>
  useOptimisticMutation({
    mutationFn: service.togglePinLetter,
    queryKey: ['letters'],
    updater: toggleField('isPinned', pinnedFirst),
  });
