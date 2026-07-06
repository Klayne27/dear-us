import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as memoryService from '../services/memoryService.js';
import { getErrorMessage } from '../services/api.js';
import { fireConfetti } from '../utils/confetti.js';

export const useMemories = (filters = {}) =>
  useInfiniteQuery({
    queryKey: ['memories', filters],
    queryFn: ({ pageParam = 1 }) => memoryService.fetchMemories({ ...filters, page: pageParam }),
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

export const useDeleteMemory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: memoryService.deleteMemory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['memories'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Memory deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useToggleFavoriteMemory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: memoryService.toggleFavoriteMemory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['memories'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
