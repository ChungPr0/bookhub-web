import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { reviewApi } from '../api/reviewApi';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import {
  AdminReviewFilterParams,
  AdminReviewReplyRequest,
  AdminReviewVisibilityRequest,
  CreateReviewRequest,
  UpdateReviewRequest,
} from '../types/review.types';

export const usePendingReviewsQuery = (page = 0, size = 10, enabled = true) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canQuery =
    enabled && isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useQuery({
    queryKey: ['reviews', 'pending', page, size],
    queryFn: () => reviewApi.getPendingReviews(page, size),
    enabled: canQuery,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useMyReviewsQuery = (page = 0, size = 10, enabled = true) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canQuery =
    enabled && isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useQuery({
    queryKey: ['reviews', 'mine', page, size],
    queryFn: () => reviewApi.getMyReviews(page, size),
    enabled: canQuery,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCreateReviewMutation = (bookSlug?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReviewRequest) => reviewApi.createReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      if (bookSlug) {
        queryClient.invalidateQueries({ queryKey: ['book', 'reviews', bookSlug] });
        queryClient.invalidateQueries({ queryKey: ['book', bookSlug] });
      }
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Cảm ơn bạn đã gửi đánh giá sản phẩm!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.');
    },
  });
};

export const useUpdateReviewMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateReviewRequest }) =>
      reviewApi.updateReview(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.success('Cập nhật bài đánh giá thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật đánh giá.');
    },
  });
};

export const useDeleteReviewMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reviewApi.deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.info('Đã xóa bài đánh giá.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa bài đánh giá.');
    },
  });
};

// ==========================================
// ADMIN REVIEW HOOKS (ARV-01 .. ARV-04)
// ==========================================
export const useAdminReviewsQuery = (params: AdminReviewFilterParams = {}) => {
  return useQuery({
    queryKey: ['admin', 'reviews', params],
    queryFn: () => reviewApi.getAdminReviews(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useUpdateReviewVisibilityMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AdminReviewVisibilityRequest }) =>
      reviewApi.updateReviewVisibility(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.success('Đã cập nhật trạng thái hiển thị đánh giá!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật trạng thái đánh giá.');
    },
  });
};

export const useReplyReviewMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AdminReviewReplyRequest }) =>
      reviewApi.replyReview(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.success('Đã lưu phản hồi của cửa hàng!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể gửi phản hồi.');
    },
  });
};

export const useDeleteReviewReplyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reviewApi.deleteReviewReply(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['book'] });
      toast.info('Đã xóa phản hồi của cửa hàng.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa phản hồi.');
    },
  });
};
