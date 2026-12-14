export type ReviewStatus = 'VISIBLE' | 'HIDDEN';

export interface ReviewBookSummaryDto {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
}

export interface ReviewAdminReplyDto {
  content: string;
  repliedAt: string;
}

// ==========================================
// CUSTOMER REVIEWS (REV-01 .. REV-05)
// ==========================================
export interface PendingReviewItemDto {
  orderId: number;
  orderCode: string;
  completedAt: string;
  reviewDeadline: string;
  book: ReviewBookSummaryDto;
}

export interface CustomerReviewItemDto {
  id: number;
  orderCode: string;
  book: ReviewBookSummaryDto;
  rating: number;
  content?: string | null;
  status: ReviewStatus;
  hiddenReason?: string | null;
  canEdit: boolean;
  editDeadline?: string | null;
  adminReply?: ReviewAdminReplyDto | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateReviewRequest {
  orderCode: string;
  bookId: number;
  rating: number;
  content?: string;
}

export interface UpdateReviewRequest {
  rating: number;
  content?: string;
}

// ==========================================
// ADMIN REVIEW MODERATION (ARV-01 .. ARV-04)
// ==========================================
export interface AdminReviewCustomerDto {
  id: number;
  fullName: string;
  phone: string;
  avatarUrl?: string | null;
}

export interface AdminReviewDto {
  id: number;
  orderId: number;
  orderCode: string;
  customer: AdminReviewCustomerDto;
  book: ReviewBookSummaryDto;
  rating: number;
  content?: string | null;
  status: ReviewStatus;
  hiddenReason?: string | null;
  adminReply?: ReviewAdminReplyDto | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface AdminReviewFilterParams {
  keyword?: string;
  bookId?: number;
  rating?: number;
  status?: ReviewStatus;
  hasReply?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export interface AdminReviewVisibilityRequest {
  status: ReviewStatus;
  reason?: string;
}

export interface AdminReviewReplyRequest {
  content: string;
}
