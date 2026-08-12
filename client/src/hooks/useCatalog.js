import { useQuery, useMutation, keepPreviousData } from '@tanstack/react-query';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';

/* -------------------------------- Products ------------------------------- */

export function useProducts(params = {}) {
  return useQuery({
    queryKey: ['products', params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data } = await api.get('/products', { params });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => (await api.get('/products/featured')).data.data,
  });
}

export function useProduct(idOrSlug) {
  return useQuery({
    queryKey: ['product', idOrSlug],
    enabled: Boolean(idOrSlug),
    queryFn: async () => (await api.get(`/products/${idOrSlug}`)).data.data,
  });
}

/* ------------------------------- Categories ------------------------------ */

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await api.get('/categories')).data.data,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await api.get('/brands')).data.data,
  });
}

/* -------------------------------- Reviews -------------------------------- */

export function useProductReviews(productId, params = {}) {
  return useQuery({
    queryKey: ['reviews', productId, params],
    enabled: Boolean(productId),
    queryFn: async () => {
      const { data } = await api.get(`/products/${productId}/reviews`, { params });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useCreateReview() {
  return useMutation({
    mutationFn: async (payload) => (await api.post('/reviews', payload)).data,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.product] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
  });
}
