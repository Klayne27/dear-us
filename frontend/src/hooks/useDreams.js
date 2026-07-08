import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/dreamService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, removeById } from './optimistic.js';

export const useDreams = () => useQuery({ queryKey: ['dreams'], queryFn: service.fetchDreams });

export const useCreateDream = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createDream,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dreams'] }); toast.success('New dream added to our bucket list 🌙'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateDream = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updateDream,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dreams'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteDream = () =>
  useOptimisticMutation({
    mutationFn: service.deleteDream,
    queryKey: ['dreams'],
    updater: removeById,
    successMessage: 'Dream removed',
  });

export const useToggleCompleteDream = () =>
  useOptimisticMutation({
    mutationFn: service.toggleCompleteDream,
    queryKey: ['dreams'],
    updater: (items, id) =>
      items.map((d) =>
        d._id === id
          ? { ...d, isCompleted: !d.isCompleted, progress: !d.isCompleted ? 100 : d.progress }
          : d
      ),
    invalidateKeys: [['stats']],
    successMessage: 'Dream status updated! 🎉',
  });
