import { useMutation, useQuery } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import {
  setCredentials,
  setUser,
  logout as logoutAction,
  selectAuth,
} from '@/features/auth/authSlice';

export function useCurrentUser() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(selectAuth);
  return useQuery({
    queryKey: ['me'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get('/auth/me');
      dispatch(setUser(data.data.user));
      return data.data.user;
    },
  });
}

export function useLogin() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/auth/login', payload);
      return data.data;
    },
    onSuccess: (data) => {
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }));
    },
  });
}

export function useRegister() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/auth/register', payload);
      return data.data;
    },
    onSuccess: (data) => {
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }));
    },
  });
}

export function useLogout() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async () => api.post('/auth/logout'),
    onSettled: () => {
      dispatch(logoutAction());
      queryClient.clear();
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/auth/forgot-password', payload)).data,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/auth/reset-password', payload)).data,
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/auth/verify-email', payload)).data,
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/auth/change-password', payload)).data,
  });
}
