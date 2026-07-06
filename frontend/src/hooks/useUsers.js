import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as service from '../services/userService.js';
import { useAuthStore } from '../stores/authStore.js';
import { getErrorMessage } from '../services/api.js';

export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: service.fetchUsers });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: service.updateMe,
    onSuccess: (user) => {
      updateUser(user);
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Profile updated 💫');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
};
