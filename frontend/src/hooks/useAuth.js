import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore.js';
import { loginRequest, getMeRequest, logoutRequest } from '../services/authService.js';
import { getErrorMessage } from '../services/api.js';

export const useLogin = () => {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}! 💗`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useLogout = () => {
  const logout = useAuthStore((s) => s.logout);
  return useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      logout();
      toast.success('See you soon! 👋');
    },
    onSettled: () => logout(),
  });
};

export const useCurrentUser = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['me'],
    queryFn: getMeRequest,
    enabled: isAuthenticated,
    retry: false,
  });
};
