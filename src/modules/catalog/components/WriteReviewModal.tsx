import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import {
  useCreateReviewMutation,
  usePendingReviewsQuery,
  useUpdateReviewMutation,
} from '@/modules/review/hooks/useReviewQueries';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';

export interface EditingReviewPayload {
  id: number;
  rating: number;
  content?: string | null;
}

export interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: number;
  bookSlug?: string;
  bookTitle: string;
  orderCode?: string;
  editingReview?: EditingReviewPayload | null;
}

const RATING_LABELS: Record<number, string> = {
  5: 'Tuyệt vời, rất đáng đọc',
  4: 'Hài lòng, nội dung hay',
  3: 'Bình thường, tạm ổn',
  2: 'Chưa hài lòng',
  1: 'Rất tệ',
};

const WriteReviewForm: React.FC<Omit<WriteReviewModalProps, 'isOpen'>> = ({
  onClose,
  bookId,
  bookSlug,
  orderCode,
  editingReview,
}) => {
  const isEditMode = Boolean(editingReview);
  const user = useAuthStore((s) => s.user);
  const isCustomer = user?.role === 'CUSTOMER';

  const [rating, setRating] = useState(editingReview?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState(editingReview?.content ?? '');
  const [selectedOrderCode, setSelectedOrderCode] = useState(orderCode || '');
  const [contentError, setContentError] = useState('');

  const shouldFetchPending = !isEditMode && !orderCode && isCustomer;
  const { data: pendingPage, isLoading: isLoadingPending } = usePendingReviewsQuery(
    0,
    50,
    shouldFetchPending
  );

  const matchingPendingOrders = useMemo(() => {
    const items = pendingPage?.items || [];
    return items.filter((item) => item.book.id === bookId);
  }, [pendingPage, bookId]);

  const createMutation = useCreateReviewMutation(bookSlug);
  const updateMutation = useUpdateReviewMutation();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const effectiveOrderCode =
    orderCode || selectedOrderCode || matchingPendingOrders[0]?.orderCode || '';
  const cannotCreateBecauseNoOrder =
    !isEditMode && !orderCode && !isLoadingPending && matchingPendingOrders.length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length > 0 && trimmed.length < 10) {
      setContentError('Nếu nhập nhận xét, nội dung cần tối thiểu 10 ký tự.');
      return;
    }
    if (trimmed.length > 2000) {
      setContentError('Nội dung nhận xét tối đa 2.000 ký tự.');
      return;
    }
    setContentError('');

    const normalizedContent = trimmed.length > 0 ? trimmed : undefined;

    if (isEditMode && editingReview) {
      updateMutation.mutate(
        {
          id: editingReview.id,
          payload: {
            rating,
            content: normalizedContent,
          },
        },
        {
          onSuccess: () => onClose(),
        }
      );
      return;
    }

    if (!effectiveOrderCode) return;

    createMutation.mutate(
      {
        orderCode: effectiveOrderCode,
        bookId,
        rating,
        content: normalizedContent,
      },
      {
        onSuccess: () => onClose(),
      }
    );
  };

  if (cannotCreateBecauseNoOrder) {
    return (
      <div className="space-y-4 py-1">
        <Alert variant="warning" title="Chưa có đơn hàng đủ điều kiện đánh giá">
          Chỉ cho phép đánh giá sách thuộc đơn hàng đã hoàn thành trong vòng 30 ngày và chưa được
          đánh giá trước đó.
        </Alert>
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Link to="/me/reviews" onClick={onClose}>
            <Button type="button">Xem sách chờ đánh giá</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-1">
      {!isEditMode && !orderCode && matchingPendingOrders.length > 1 && (
        <Select
          label="Chọn đơn hàng đã mua"
          value={effectiveOrderCode}
          onChange={(e) => setSelectedOrderCode(e.target.value)}
          options={matchingPendingOrders.map((o) => ({
            value: o.orderCode,
            label: `Đơn #${o.orderCode}`,
          }))}
        />
      )}

      {!isEditMode && effectiveOrderCode && (
        <p className="text-xs text-slate-500">
          Đơn hàng:{' '}
          <span className="font-mono font-bold text-slate-800">#{effectiveOrderCode}</span>
        </p>
      )}

      {/* Rating Stars Selection */}
      <div className="space-y-1.5 text-center py-3.5 bg-blue-50/70 rounded-xl border border-blue-100">
        <label className="block text-xs font-semibold text-slate-700">Mức độ hài lòng</label>
        <div className="flex justify-center items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-1 text-slate-300 transition-colors duration-150 cursor-pointer"
              aria-label={`${star} sao`}
            >
              <Star
                className={`w-7 h-7 ${
                  star <= (hoverRating || rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-blue-700">{RATING_LABELS[rating]}</p>
      </div>

      <Textarea
        label="Nhận xét"
        helperText="Tùy chọn, từ 10 đến 2.000 ký tự."
        rows={4}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          if (contentError) setContentError('');
        }}
        placeholder="Chia sẻ cảm nhận về nội dung, chất lượng in ấn và đóng gói..."
        error={contentError || undefined}
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
          Hủy
        </Button>
        <Button
          type="submit"
          isLoading={isPending}
          disabled={!isEditMode && (isLoadingPending || !effectiveOrderCode)}
        >
          {isEditMode ? 'Lưu thay đổi' : 'Gửi đánh giá'}
        </Button>
      </div>
    </form>
  );
};

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  isOpen,
  onClose,
  bookId,
  bookSlug,
  bookTitle,
  orderCode,
  editingReview,
}) => {
  const isEditMode = Boolean(editingReview);
  const formKey = `${bookId}-${orderCode || ''}-${editingReview?.id ?? 'new'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Sửa đánh giá' : 'Đánh giá sách'}
      description={`Chia sẻ cảm nhận về "${bookTitle}"`}
    >
      {isOpen && (
        <WriteReviewForm
          key={formKey}
          onClose={onClose}
          bookId={bookId}
          bookSlug={bookSlug}
          bookTitle={bookTitle}
          orderCode={orderCode}
          editingReview={editingReview}
        />
      )}
    </Modal>
  );
};
