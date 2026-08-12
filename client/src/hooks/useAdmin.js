import { useQuery, useMutation, keepPreviousData } from '@tanstack/react-query';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';

/* ------------------------------ Dashboard ------------------------------ */
export function useDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data.data,
  });
}

export function useSalesAnalytics(days = 30) {
  return useQuery({
    queryKey: ['admin', 'sales', days],
    queryFn: async () => (await api.get('/admin/analytics/sales', { params: { days } })).data.data,
  });
}

export function useTopProducts() {
  return useQuery({
    queryKey: ['admin', 'top-products'],
    queryFn: async () => (await api.get('/admin/analytics/top-products')).data.data,
  });
}

/* -------------------------------- Orders ------------------------------- */
export function useAdminOrders(params = {}) {
  return useQuery({
    queryKey: ['admin', 'orders', params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data } = await api.get('/orders/admin/all', { params });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useUpdateOrderStatus() {
  return useMutation({
    mutationFn: async ({ id, ...payload }) =>
      (await api.patch(`/orders/${id}/status`, payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  });
}

/* ------------------------------- Products ------------------------------ */
export function useCreateProduct() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/products', payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useUpdateProduct() {
  return useMutation({
    mutationFn: async ({ id, ...payload }) => (await api.patch(`/products/${id}`, payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useDeleteProduct() {
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/products/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}

/* -------------------------------- Coupons ------------------------------ */
export function useCoupons() {
  return useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: async () => (await api.get('/coupons')).data.data,
  });
}

export function useCreateCoupon() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/coupons', payload)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] }),
  });
}

export function useDeleteCoupon() {
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/coupons/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] }),
  });
}

/* --------------------------------- Users ------------------------------- */
export function useUsers(params = {}) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data } = await api.get('/users', { params });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useUpdateUserRole() {
  return useMutation({
    mutationFn: async ({ id, role }) => (await api.patch(`/users/${id}/role`, { role })).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}

export function useToggleUserStatus() {
  return useMutation({
    mutationFn: async (id) => (await api.patch(`/users/${id}/status`)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}
