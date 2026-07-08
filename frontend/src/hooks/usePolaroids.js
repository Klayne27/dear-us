import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/polaroidService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, toggleField, removeById, applyOrder } from './optimistic.js';

export const usePolaroids = () => useQuery({ queryKey: ['polaroids'], queryFn: service.fetchPolaroids });

export const useCreatePolaroid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createPolaroid,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['polaroids'] }); toast.success('Polaroid pinned to the wall! 🖼️'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdatePolaroid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updatePolaroid,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['polaroids'] }); toast.success('Polaroid updated'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeletePolaroid = () =>
  useOptimisticMutation({
    mutationFn: service.deletePolaroid,
    queryKey: ['polaroids'],
    updater: removeById,
    successMessage: 'Polaroid removed',
  });

export const useTogglePinPolaroid = () =>
  useOptimisticMutation({
    mutationFn: service.togglePinPolaroid,
    queryKey: ['polaroids'],
    updater: toggleField('isPinned'),
  });

// optimistic reorder is what stops the drag-drop from visibly snapping back
export const useReorderPolaroids = () =>
  useOptimisticMutation({
    mutationFn: service.reorderPolaroids,
    queryKey: ['polaroids'],
    updater: applyOrder,
  });
