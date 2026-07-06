import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/polaroidService.js';
import { getErrorMessage } from '../services/api.js';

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

export const useDeletePolaroid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deletePolaroid,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['polaroids'] }); toast.success('Polaroid removed'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useTogglePinPolaroid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.togglePinPolaroid,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['polaroids'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useReorderPolaroids = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.reorderPolaroids,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['polaroids'] }),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
