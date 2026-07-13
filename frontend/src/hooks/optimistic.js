import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../services/api.js';

// Apply an items-array transform to any cached shape: flat array
// (letters/polaroids/dreams/...) or infinite query { pages: [{ items }] }
// (memories).
export const mapCache = (data, fn) => {
  if (!data) return data;
  if (Array.isArray(data)) return fn(data);
  if (Array.isArray(data.pages)) {
    return {
      ...data,
      pages: data.pages.map((p) => (Array.isArray(p.items) ? { ...p, items: fn(p.items) } : p)),
    };
  }
  return data;
};

// Optimistic list mutation: applies `updater` to every cached variant of
// `queryKey` immediately, rolls back on error, reconciles on settle.
export const useOptimisticMutation = ({
  mutationFn,
  queryKey, // prefix key, e.g. ['letters'] — matches all params variants
  updater, // (items, variables) => newItems
  invalidateKeys = [], // extra keys to invalidate on settle, e.g. [['stats']]
  successMessage,
}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (variables) => {
      await qc.cancelQueries({ queryKey });
      const snapshots = qc.getQueriesData({ queryKey });
      qc.setQueriesData({ queryKey }, (old) => mapCache(old, (items) => updater(items, variables)));
      return { snapshots };
    },
    onError: (e, _variables, ctx) => {
      ctx?.snapshots?.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(getErrorMessage(e));
    },
    onSuccess: () => {
      if (successMessage) toast.success(successMessage);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey });
      invalidateKeys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
    },
  });
};

// --- shared updaters (variables shapes match the existing services) ---

export const toggleField = (field, sorter) => (items, id) => {
  const next = items.map((it) => (it._id === id ? { ...it, [field]: !it[field] } : it));
  return sorter ? next.sort(sorter) : next;
};

export const removeById = (items, id) => items.filter((it) => it._id !== id);

// orderList: [{ id, order }] — matches the polaroid reorder payload
export const applyOrder = (items, orderList) => {
  const pos = new Map(orderList.map(({ id, order }) => [id, order]));
  return items
    .map((it) => (pos.has(it._id) ? { ...it, order: pos.get(it._id) } : it))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};
