import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/eventService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, removeById } from './optimistic.js';

export const useEvents = () => useQuery({ queryKey: ['events'], queryFn: service.fetchEvents });

export const useCreateEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createEvent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Added to our calendar 🗓️');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteEvent = () =>
  useOptimisticMutation({
    mutationFn: service.deleteEvent,
    queryKey: ['events'],
    updater: removeById,
    invalidateKeys: [['stats']],
    successMessage: 'Event removed',
  });
