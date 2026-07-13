import { useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import * as service from '../services/stripService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, toggleField, removeById } from './optimistic.js';

const PAGE_SIZE = 30;

// Pages of 30 (same pattern as notifications), newest first.
export const useStrips = () =>
  useInfiniteQuery({
    queryKey: ['strips'],
    queryFn: ({ pageParam = 1 }) => service.fetchStrips({ page: pageParam, limit: PAGE_SIZE }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

// Flattens the infinite pages into one list (what most consumers want).
export const useStripItems = () => {
  const query = useStrips();
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) || [], [query.data]);
  return { ...query, items };
};

export const useCreateStrip = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createStrip,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['strips'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Strip saved to our gallery 📸');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteStrip = () =>
  useOptimisticMutation({
    mutationFn: service.deleteStrip,
    queryKey: ['strips'],
    updater: removeById,
    invalidateKeys: [['stats']],
    successMessage: 'Strip deleted',
  });

export const useToggleFavoriteStrip = () =>
  useOptimisticMutation({
    mutationFn: service.toggleFavoriteStrip,
    queryKey: ['strips'],
    updater: toggleField('isFavorite'),
  });
