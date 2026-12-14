import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AdminReviewDto,
  AdminReviewFilterParams,
  AdminReviewReplyRequest,
  AdminReviewVisibilityRequest,
  CreateReviewRequest,
  CustomerReviewItemDto,
  PendingReviewItemDto,
  UpdateReviewRequest,
} from '../types/review.types';

export const reviewApi = {
  // REV-01: Danh sách sách đã mua chờ đánh giá
  getPendingReviews: async (
    page = 0,
    size = 10
  ): Promise<PageResponse<PendingReviewItemDto>> => {
    const res = await axiosClient.get<PageResponse<PendingReviewItemDto>>(
      '/me/reviews/pending',
      { params: { page, size } }
    );
    return res.data;
  },

  // REV-02: Lịch sử đánh giá của tôi
  getMyReviews: async (
    page = 0,
    size = 10
  ): Promise<PageResponse<CustomerReviewItemDto>> => {
    const res = await axiosClient.get<PageResponse<CustomerReviewItemDto>>(
      '/me/reviews',
      { params: { page, size } }
    );
    return res.data;
  },

  // REV-03: Viết đánh giá mới
  createReview: async (payload: CreateReviewRequest): Promise<CustomerReviewItemDto> => {
    const res = await axiosClient.post<CustomerReviewItemDto>('/me/reviews', payload);
    return res.data;
  },

  // REV-04: Chỉnh sửa đánh giá trong hạn 30 ngày
  updateReview: async (
    id: number,
    payload: UpdateReviewRequest
  ): Promise<CustomerReviewItemDto> => {
    const res = await axiosClient.put<CustomerReviewItemDto>(`/me/reviews/${id}`, payload);
    return res.data;
  },

  // REV-05: Xóa bài đánh giá trong hạn 30 ngày
  deleteReview: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/me/reviews/${id}`);
  },

  // ARV-01: Danh sách đánh giá Admin
  getAdminReviews: async (
    params: AdminReviewFilterParams = {}
  ): Promise<PageResponse<AdminReviewDto>> => {
    const res = await axiosClient.get<PageResponse<AdminReviewDto>>('/admin/reviews', {
      params,
    });
    return res.data;
  },

  // ARV-02: Ẩn / Mở lại hiển thị đánh giá (ADMIN, MANAGER)
  updateReviewVisibility: async (
    id: number,
    payload: AdminReviewVisibilityRequest
  ): Promise<void> => {
    await axiosClient.patch<null>(`/admin/reviews/${id}/visibility`, payload);
  },

  // ARV-03: Phản hồi nhận xét của khách hàng
  replyReview: async (id: number, payload: AdminReviewReplyRequest): Promise<void> => {
    await axiosClient.put<null>(`/admin/reviews/${id}/reply`, payload);
  },

  // ARV-04: Xóa phản hồi của cửa hàng
  deleteReviewReply: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/reviews/${id}/reply`);
  },
};
