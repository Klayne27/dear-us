import { useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import * as service from '../services/voiceNoteService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, removeById } from './optimistic.js';

const PAGE_SIZE = 30;

// Pages of 30 (same pattern as notifications).
export const useVoiceNotes = () =>
  useInfiniteQuery({
    queryKey: ['voiceNotes'],
    queryFn: ({ pageParam = 1 }) => service.fetchVoiceNotes({ page: pageParam, limit: PAGE_SIZE }),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

// Flattens the infinite pages into one list (what most consumers want).
export const useVoiceNoteItems = () => {
  const query = useVoiceNotes();
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) || [], [query.data]);
  return { ...query, items };
};

export const useCreateVoiceNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createVoiceNote,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['voiceNotes'] }); toast.success('Voice note saved 🎙️'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateVoiceNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updateVoiceNote,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['voiceNotes'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteVoiceNote = () =>
  useOptimisticMutation({
    mutationFn: service.deleteVoiceNote,
    queryKey: ['voiceNotes'],
    updater: removeById,
    successMessage: 'Voice note deleted',
  });
