import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/stripService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, toggleField, removeById } from './optimistic.js';

export const useStrips = () => useQuery({ queryKey: ['strips'], queryFn: service.fetchStrips });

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
