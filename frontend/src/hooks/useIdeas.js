import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/ideaService.js';
import { getErrorMessage } from '../services/api.js';
import { useOptimisticMutation, removeById } from './optimistic.js';

export const useIdeas = () => useQuery({ queryKey: ['ideas'], queryFn: service.fetchIdeas });

export const useCreateIdea = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: service.createIdea,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ideas'] });
      toast.success('Idea pitched 💡');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};

// Optimistic heart: flips the current user's like in the cached list right
// away; the settled invalidation reconciles with the server.
export const useToggleLikeIdea = (currentUserId) =>
  useOptimisticMutation({
    mutationFn: service.toggleLikeIdea,
    queryKey: ['ideas'],
    updater: (items, id) =>
      items.map((idea) => {
        if (idea._id !== id) return idea;
        const liked = idea.likes?.some((uid) => String(uid) === String(currentUserId));
        return {
          ...idea,
          likes: liked
            ? idea.likes.filter((uid) => String(uid) !== String(currentUserId))
            : [...(idea.likes || []), currentUserId],
        };
      }),
  });

export const useDeleteIdea = () =>
  useOptimisticMutation({
    mutationFn: service.deleteIdea,
    queryKey: ['ideas'],
    updater: removeById,
    successMessage: 'Idea removed',
  });

// Fire-and-forget poke to the partner; no cache change, just a toast.
export const useNudgeIdea = () =>
  useMutation({
    mutationFn: service.nudgeIdea,
    onSuccess: () => toast.success('Nudge sent 👉'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
