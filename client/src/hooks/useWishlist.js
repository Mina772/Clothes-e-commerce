import { useQuery, useMutation } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { selectAuth } from '@/features/auth/authSlice';

const KEY = ['wishlist'];

export function useWishlist() {
  const { isAuthenticated } = useSelector(selectAuth);
  return useQuery({
    queryKey: KEY,
    enabled: isAuthenticated,
    queryFn: async () => (await api.get('/wishlist')).data.data,
  });
}

export function useToggleWishlist() {
  return useMutation({
    mutationFn: async ({ productId, inWishlist }) => {
      if (inWishlist) return (await api.delete(`/wishlist/${productId}`)).data.data;
      return (await api.post(`/wishlist/${productId}`)).data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
