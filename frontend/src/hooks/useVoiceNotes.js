import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/voiceNoteService.js';
import { getErrorMessage } from '../services/api.js';

export const useVoiceNotes = () => useQuery({ queryKey: ['voiceNotes'], queryFn: service.fetchVoiceNotes });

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

export const useDeleteVoiceNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deleteVoiceNote,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['voiceNotes'] }); toast.success('Voice note deleted'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
