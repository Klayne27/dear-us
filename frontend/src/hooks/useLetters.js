import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/letterService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, toggleField, removeById } from './optimistic.js';

export const useLetters = (params) => useQuery({ queryKey: ['letters', params], queryFn: () => service.fetchLetters(params) });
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
    successMessage: 'Letter deleted',
  });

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
