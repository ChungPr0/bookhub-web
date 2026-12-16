import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { catalogApi } from '../api/catalogApi';
import {
  BookFilterParams,
  BookReviewFilterParams,
  CreateAdminBookRequest,
  CreateReviewRequest,
  MediaFolder,
} from '../types/catalog.types';

export const useCategoryTreeQuery = () => {
  return useQuery({
    queryKey: ['categories', 'tree'],
    queryFn: () => catalogApi.getCategoryTree(),
    staleTime: 15 * 60 * 1000,
  });
};

export const useCategoryDetailQuery = (slug?: string) => {
  return useQuery({
    queryKey: ['categories', 'detail', slug],
    queryFn: () => catalogApi.getCategoryBySlug(slug!),
    staleTime: 10 * 60 * 1000,
    enabled: Boolean(slug),
  });
};

export const useBooksQuery = (params: BookFilterParams) => {
  return useQuery({
    queryKey: ['books', 'list', params],
    queryFn: () => catalogApi.getBooks(params),
    staleTime: 2 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCatalogBaseFacetsQuery = () => {
  return useQuery({
    queryKey: ['books', 'base-facets'],
    queryFn: async () => {
      const res = await catalogApi.getBooks({ page: 0, size: 1 });
      return res.facets;
    },
    staleTime: 15 * 60 * 1000,
  });
};

export const useBookDetailQuery = (slug?: string) => {
  return useQuery({
    queryKey: ['books', 'detail', slug],
    queryFn: () => catalogApi.getBookDetail(slug!),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(slug),
  });
};

export const useRelatedBooksQuery = (slug?: string, limit = 8) => {
  return useQuery({
    queryKey: ['books', 'related', slug, limit],
    queryFn: () => catalogApi.getRelatedBooks(slug!, limit),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(slug),
  });
};

export const useBestSellersQuery = (params?: { limit?: number; categorySlug?: string }) => {
  return useQuery({
    queryKey: ['books', 'best-sellers', params?.limit ?? 10, params?.categorySlug ?? ''],
    queryFn: () => catalogApi.getBestSellers(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useNewArrivalsQuery = (params?: { limit?: number; categorySlug?: string }) => {
  return useQuery({
    queryKey: ['books', 'new-arrivals', params?.limit ?? 10, params?.categorySlug ?? ''],
    queryFn: () => catalogApi.getNewArrivals(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useBookReviewsQuery = (slug?: string, params: BookReviewFilterParams = {}) => {
  return useQuery({
    queryKey: ['books', 'reviews', slug, params],
    queryFn: () => catalogApi.getBookReviews(slug!, params),
    staleTime: 60 * 1000,
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
  });
};

export const useAuthorsQuery = (page = 0, size = 20) => {
  return useQuery({
    queryKey: ['authors', 'list', page, size],
    queryFn: () => catalogApi.getAuthors({ page, size }),
    staleTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAuthorDetailQuery = (slug?: string) => {
  return useQuery({
    queryKey: ['authors', 'detail', slug],
    queryFn: () => catalogApi.getAuthorBySlug(slug!),
    staleTime: 10 * 60 * 1000,
    enabled: Boolean(slug),
  });
};

export const usePublishersQuery = (page = 0, size = 20) => {
  return useQuery({
    queryKey: ['publishers', 'list', page, size],
    queryFn: () => catalogApi.getPublishers({ page, size }),
    staleTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const usePublisherDetailQuery = (slug?: string) => {
  return useQuery({
    queryKey: ['publishers', 'detail', slug],
    queryFn: () => catalogApi.getPublisherBySlug(slug!),
    staleTime: 10 * 60 * 1000,
    enabled: Boolean(slug),
  });
};

export const useUploadMediaSingleMutation = () => {
  return useMutation({
    mutationFn: ({ file, folder = 'BOOKS' }: { file: File; folder?: MediaFolder }) =>
      catalogApi.uploadMediaSingle(file, folder),
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể tải ảnh lên. Vui lòng thử lại.');
    },
  });
};

export const useUploadMediaBatchMutation = () => {
  return useMutation({
    mutationFn: ({ files, folder = 'BOOKS' }: { files: File[]; folder?: MediaFolder }) =>
      catalogApi.uploadMediaBatch(files, folder),
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể tải hàng loạt ảnh lên. Vui lòng thử lại.');
    },
  });
};

// ==========================================
// Scaffold hooks (upgraded in Phase 4 & 5)
// ==========================================
export const useCreateReviewMutation = (bookSlugOrId: string | number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReviewRequest) => catalogApi.createReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books', 'reviews', bookSlugOrId] });
      queryClient.invalidateQueries({ queryKey: ['books', 'detail', bookSlugOrId] });
      toast.success('Gửi đánh giá thành công! Cảm ơn bạn.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.');
    },
  });
};

export const useAdminBooksQuery = (params: { page?: number; size?: number; search?: string } = {}) => {
  return useQuery({
    queryKey: ['admin', 'books', params],
    queryFn: () => catalogApi.getAdminBooks(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCreateAdminBookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAdminBookRequest) => catalogApi.createAdminBook(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Thêm sách mới thành công!');
    },
  });
};

export const useUpdateAdminBookMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CreateAdminBookRequest>) => catalogApi.updateAdminBook(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Cập nhật thông tin sách thành công!');
    },
  });
};

export const useToggleBookStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => catalogApi.toggleBookStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success('Cập nhật trạng thái sách thành công!');
    },
  });
};
