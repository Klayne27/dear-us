import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as memoryService from '../services/memoryService.js';
import { getErrorMessage } from '../services/api.js';
import { fireConfetti } from '../utils/confetti.js';
import { useOptimisticMutation, toggleField, removeById } from './optimistic.js';

// Pages of 30 by default; callers may pass their own limit in `filters`.
export const useMemories = (filters = {}) =>
  useInfiniteQuery({
    queryKey: ['memories', filters],
    queryFn: ({ pageParam = 1 }) => memoryService.fetchMemories({ limit: 30, ...filters, page: pageParam }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

export const useMemory = (id) =>
  useQuery({ queryKey: ['memory', id], queryFn: () => memoryService.fetchMemory(id), enabled: !!id });

export const useCreateMemory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: memoryService.createMemory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['memories'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Memory added! 📸');
      fireConfetti();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateMemory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: memoryService.updateMemory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['memories'] });
      toast.success('Memory updated');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteMemory = () =>
  useOptimisticMutation({
    mutationFn: memoryService.deleteMemory,
    queryKey: ['memories'],
    updater: removeById,
    invalidateKeys: [['stats']],
    successMessage: 'Memory deleted',
  });

export const useToggleFavoriteMemory = () =>
  useOptimisticMutation({
    mutationFn: memoryService.toggleFavoriteMemory,
    queryKey: ['memories'],
    updater: toggleField('isFavorite'),
  });

// Reorder needs custom optimistic handling: memories is an infinite query, so
// the generic per-page updater can't move items across page boundaries. We
// flatten every page, sort by the new order map, then re-chunk preserving each
// page's original length.
const reorderInfinite = (data, orderList) => {
  if (!data?.pages) return data;
  const pos = new Map(orderList.map(({ id, order }) => [id, order]));
  const flat = data.pages.flatMap((p) => p.items);
  const sorted = [...flat].sort(
    (a, b) => (pos.get(a._id) ?? a.order ?? 0) - (pos.get(b._id) ?? b.order ?? 0)
  );
  const pages = [];
  let i = 0;
  for (const p of data.pages) {
    pages.push({ ...p, items: sorted.slice(i, i + p.items.length) });
    i += p.items.length;
  }
  return { ...data, pages };
};

export const useReorderMemories = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: memoryService.reorderMemories,
    onMutate: async (orderList) => {
      await qc.cancelQueries({ queryKey: ['memories'] });
      const snapshots = qc.getQueriesData({ queryKey: ['memories'] });
      qc.setQueriesData({ queryKey: ['memories'] }, (old) => reorderInfinite(old, orderList));
      return { snapshots };
    },
    onError: (e, _vars, ctx) => {
      ctx?.snapshots?.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(getErrorMessage(e));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['memories'] }),
  });
};
