import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/songService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, removeById, applyOrder } from './optimistic.js';

export const useSongs = () => useQuery({ queryKey: ['songs'], queryFn: service.fetchSongs });

export const useCreateSong = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createSong,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['songs'] }); toast.success('Song added to our playlist 🎵'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateSong = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updateSong,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['songs'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteSong = () =>
  useOptimisticMutation({
    mutationFn: service.deleteSong,
    queryKey: ['songs'],
    updater: removeById,
    successMessage: 'Song removed',
  });

export const useReorderSongs = () =>
  useOptimisticMutation({
    mutationFn: service.reorderSongs,
    queryKey: ['songs'],
    updater: applyOrder,
  });
