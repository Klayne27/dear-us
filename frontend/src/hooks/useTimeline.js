import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/timelineService.js';
import { getErrorMessage } from '../services/api.js';

export const useTimeline = () => useQuery({ queryKey: ['timeline'], queryFn: service.fetchTimelineEvents });

export const useCreateTimelineEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createTimelineEvent,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['timeline'] }); toast.success('Milestone added! ✨'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useUpdateTimelineEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.updateTimelineEvent,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['timeline'] }); toast.success('Milestone updated'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

export const useDeleteTimelineEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.deleteTimelineEvent,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['timeline'] }); toast.success('Milestone deleted'); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
