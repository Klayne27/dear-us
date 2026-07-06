import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/letterService.js';
import { getErrorMessage } from '../services/api.js';

export const useLetters = (params) => useQuery({ queryKey: ['letters', params], queryFn: () => service.fetchLetters(params) });
export const useLetter = (id) => useQuery({ queryKey: ['letter', id], queryFn: () => service.fetchLetter(id), enabled: !!id });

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

export const useDeleteLetter = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deleteLetter,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['letters'] }); toast.success('Letter deleted'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useToggleFavoriteLetter = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: service.toggleFavoriteLetter, onSuccess: () => qc.invalidateQueries({ queryKey: ['letters'] }) });
};

export const useTogglePinLetter = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: service.togglePinLetter, onSuccess: () => qc.invalidateQueries({ queryKey: ['letters'] }) });
};
