import { useQuery, useMutation } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { selectAuth } from '@/features/auth/authSlice';

const CART_KEY = ['cart'];

export function useCart() {
  const { isAuthenticated } = useSelector(selectAuth);
  return useQuery({
    queryKey: CART_KEY,
    enabled: isAuthenticated,
    queryFn: async () => (await api.get('/cart')).data.data,
  });
}

const setCart = (data) => queryClient.setQueryData(CART_KEY, data);

export function useAddToCart() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/cart/items', payload)).data.data,
    onSuccess: setCart,
  });
}

export function useUpdateCartItem() {
  return useMutation({
    mutationFn: async ({ itemId, quantity }) =>
      (await api.patch(`/cart/items/${itemId}`, { quantity })).data.data,
    onSuccess: setCart,
  });
}

export function useRemoveCartItem() {
  return useMutation({
    mutationFn: async (itemId) => (await api.delete(`/cart/items/${itemId}`)).data.data,
    onSuccess: setCart,
  });
}

export function useClearCart() {
  return useMutation({
    mutationFn: async () => (await api.delete('/cart')).data.data,
    onSuccess: setCart,
  });
}

export function useApplyCoupon() {
  return useMutation({
    mutationFn: async (code) => (await api.post('/cart/coupon', { code })).data.data,
    onSuccess: setCart,
  });
}

export function useRemoveCoupon() {
  return useMutation({
    mutationFn: async () => (await api.delete('/cart/coupon')).data.data,
    onSuccess: setCart,
  });
}
