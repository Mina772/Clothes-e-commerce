import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { setUser } from '@/features/auth/authSlice';

export function useUpdateProfile() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (payload) => (await api.patch('/users/me', payload)).data.data.user,
    onSuccess: (user) => {
      dispatch(setUser(user));
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useUploadAvatar() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (file) => {
      const form = new FormData();
      form.append('avatar', file);
      const { data } = await api.post('/users/me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data.user;
    },
    onSuccess: (user) => dispatch(setUser(user)),
  });
}

export function useAddresses() {
  return {
    add: useMutation({
      mutationFn: async (payload) => (await api.post('/users/me/addresses', payload)).data.data,
    }),
    update: useMutation({
      mutationFn: async ({ id, ...payload }) =>
        (await api.patch(`/users/me/addresses/${id}`, payload)).data.data,
    }),
    remove: useMutation({
      mutationFn: async (id) => (await api.delete(`/users/me/addresses/${id}`)).data.data,
    }),
  };
}
