import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/dreamService.js';
import { getErrorMessage } from '../services/api.js';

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

export const useDeleteDream = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deleteDream,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dreams'] }); toast.success('Dream removed'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useToggleCompleteDream = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.toggleCompleteDream,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dreams'] }); qc.invalidateQueries({ queryKey: ['stats'] }); toast.success('Dream status updated! 🎉'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
