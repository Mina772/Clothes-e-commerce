import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';

export function useMyOrders(params = {}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: async () => {
      const { data } = await api.get('/orders', { params });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: ['order', id],
    enabled: Boolean(id),
    queryFn: async () => (await api.get(`/orders/${id}`)).data.data,
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/orders', payload)).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useCancelOrder() {
  return useMutation({
    mutationFn: async (id) => (await api.post(`/orders/${id}/cancel`)).data.data,
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      if (order) queryClient.setQueryData(['order', order._id], order);
    },
  });
}

export function useConfirmPayment() {
  return useMutation({
    mutationFn: async ({ id, provider, transactionId }) =>
      (await api.post(`/orders/${id}/pay/confirm`, { provider, transactionId })).data.data,
    onSuccess: (order) => {
      if (order) queryClient.setQueryData(['order', order._id], order);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
