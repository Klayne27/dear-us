import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/songService.js';
import { getErrorMessage } from '../services/api.js';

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

export const useDeleteSong = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deleteSong,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['songs'] }); toast.success('Song removed'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
