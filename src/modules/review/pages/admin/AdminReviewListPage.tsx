import React, { useState } from 'react';
import { Search, Star, EyeOff, Eye, MessageSquareReply, Trash2 } from 'lucide-react';
import {
  useAdminReviewsQuery,
  useUpdateReviewVisibilityMutation,
  useReplyReviewMutation,
  useDeleteReviewReplyMutation,
} from '../../hooks/useReviewQueries';
import { AdminReviewDto, ReviewStatus } from '../../types/review.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatVNDateTime } from '@/core/utils/dateTime';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

export const AdminReviewListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canModerateVisibility = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [rating, setRating] = useState<number | undefined>();
  const [status, setStatus] = useState<ReviewStatus | undefined>();
  const [hasReply, setHasReply] = useState<boolean | undefined>();
  const [page, setPage] = useState(0);

  const [replyTarget, setReplyTarget] = useState<AdminReviewDto | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replyError, setReplyError] = useState('');

  const [hideTarget, setHideTarget] = useState<AdminReviewDto | null>(null);
  const [hideReason, setHideReason] = useState('');
  const [hideError, setHideError] = useState('');

  const [deleteReplyTargetId, setDeleteReplyTargetId] = useState<number | null>(null);

  const { data, isLoading } = useAdminReviewsQuery({
    keyword: keyword.trim() || undefined,
    rating,
    status,
    hasReply,
    page,
    size: 15,
    sort: 'createdAt,desc',
  });

  const visibilityMutation = useUpdateReviewVisibilityMutation();
  const replyMutation = useReplyReviewMutation();
  const deleteReplyMutation = useDeleteReviewReplyMutation();

  const reviews = data?.items || [];
  const pageMetadata = data?.page;

  const openReplyModal = (rev: AdminReviewDto) => {
    setReplyTarget(rev);
    setReplyContent(rev.adminReply?.content || '');
    setReplyError('');
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    const trimmed = replyContent.trim();
    if (trimmed.length < 2 || trimmed.length > 1000) {
      setReplyError('Nội dung phản hồi từ 2 đến 1.000 ký tự.');
      return;
    }
    replyMutation.mutate(
      { id: replyTarget.id, payload: { content: trimmed } },
      {
        onSuccess: () => {
          setReplyTarget(null);
          setReplyContent('');
        },
      }
    );
  };

  const openHideModal = (rev: AdminReviewDto) => {
    setHideTarget(rev);
    setHideReason(rev.hiddenReason || '');
    setHideError('');
  };

  const handleSubmitHide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hideTarget) return;
    const trimmed = hideReason.trim();
    if (!trimmed) {
      setHideError('Vui lòng nhập lý do ẩn.');
      return;
    }
    visibilityMutation.mutate(
      { id: hideTarget.id, payload: { status: 'HIDDEN', reason: trimmed } },
      {
        onSuccess: () => {
          setHideTarget(null);
          setHideReason('');
        },
      }
    );
  };

  const handleRestoreVisible = (rev: AdminReviewDto) => {
    visibilityMutation.mutate({
      id: rev.id,
      payload: { status: 'VISIBLE' },
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Đánh giá"
        description="Phản hồi nhận xét khách hàng và kiểm duyệt nội dung."
      />

      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Tìm nội dung, tên sách, SĐT..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-36">
          <Select
            value={rating ? String(rating) : ''}
            onChange={(e) => {
              setRating(e.target.value ? Number(e.target.value) : undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả sao', value: '' },
              { label: '5 sao', value: '5' },
              { label: '4 sao', value: '4' },
              { label: '3 sao', value: '3' },
              { label: '2 sao', value: '2' },
              { label: '1 sao', value: '1' },
            ]}
          />
        </div>
        <div className="w-full sm:w-40">
          <Select
            value={status || ''}
            onChange={(e) => {
              setStatus((e.target.value as ReviewStatus) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả trạng thái', value: '' },
              { label: 'Đang hiển thị', value: 'VISIBLE' },
              { label: 'Đã ẩn', value: 'HIDDEN' },
            ]}
          />
        </div>
        <div className="w-full sm:w-40">
          <Select
            value={hasReply === undefined ? '' : String(hasReply)}
            onChange={(e) => {
              if (e.target.value === '') setHasReply(undefined);
              else setHasReply(e.target.value === 'true');
              setPage(0);
            }}
            options={[
              { label: 'Tất cả phản hồi', value: '' },
              { label: 'Chưa phản hồi', value: 'false' },
              { label: 'Đã phản hồi', value: 'true' },
            ]}
          />
        </div>
      </FilterBar>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Skeleton className="w-11 h-16 rounded-lg shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Chưa có đánh giá"
              description="Không có đánh giá khớp với bộ lọc."
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 space-y-3 hover:bg-blue-50/20 transition-colors duration-150"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <img
                      src={rev.book.thumbnailUrl || FALLBACK_IMAGE}
                      alt={rev.book.title}
                      className="w-11 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{rev.book.title}</span>
                        <span className="text-3xs font-mono text-slate-400">#{rev.orderCode}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-2xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {rev.customer.fullName}
                        </span>
                        <span>({rev.customer.phone})</span>
                        <span>•</span>
                        <span>{formatVNDateTime(rev.createdAt)}</span>
                      </div>

                      <div className="flex items-center gap-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-current' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <StatusBadge domain="review" status={rev.status} />

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openReplyModal(rev)}
                      leftIcon={<MessageSquareReply className="w-3.5 h-3.5" />}
                    >
                      {rev.adminReply ? 'Sửa phản hồi' : 'Phản hồi'}
                    </Button>

                    {rev.adminReply && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => setDeleteReplyTargetId(rev.id)}
                        title="Xóa phản hồi"
                        aria-label="Xóa phản hồi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}

                    {canModerateVisibility &&
                      (rev.status === 'VISIBLE' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                          onClick={() => openHideModal(rev)}
                          leftIcon={<EyeOff className="w-3.5 h-3.5" />}
                        >
                          Ẩn
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                          onClick={() => handleRestoreVisible(rev)}
                          isLoading={visibilityMutation.isPending}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Hiện lại
                        </Button>
                      ))}
                  </div>
                </div>

                {rev.content ? (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
                    {rev.content}
                  </p>
                ) : (
                  <p className="text-2xs text-slate-400 italic">Không có bình luận.</p>
                )}

                {rev.status === 'HIDDEN' && rev.hiddenReason && (
                  <Alert variant="error" title="Lý do ẩn">
                    {rev.hiddenReason}
                  </Alert>
                )}

                {rev.adminReply && (
                  <Alert variant="info" title="Phản hồi của BookHub">
                    <p className="text-slate-700">{rev.adminReply.content}</p>
                    <p className="text-2xs text-blue-600 mt-1">
                      {formatVNDateTime(rev.adminReply.repliedAt)}
                    </p>
                  </Alert>
                )}
              </div>
            ))}
          </div>
        )}

        {pageMetadata && pageMetadata.totalPages > 1 && (
          <div className="px-4 py-2 border-t border-slate-200 bg-slate-50/50">
            <Pagination page={pageMetadata} onPageChange={(p) => setPage(p)} className="py-1" />
          </div>
        )}
      </Card>

      {/* Reply Modal */}
      <Modal
        isOpen={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title={replyTarget?.adminReply ? 'Sửa phản hồi' : 'Phản hồi đánh giá'}
        description={
          replyTarget
            ? `${replyTarget.customer.fullName} — ${replyTarget.book.title}`
            : undefined
        }
      >
        <form onSubmit={handleSubmitReply} className="space-y-4">
          <Textarea
            label="Nội dung phản hồi"
            rows={4}
            value={replyContent}
            onChange={(e) => {
              setReplyContent(e.target.value);
              if (replyError) setReplyError('');
            }}
            placeholder="Nhập phản hồi của cửa hàng (2–1.000 ký tự)..."
            error={replyError || undefined}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={() => setReplyTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" isLoading={replyMutation.isPending}>
              Lưu phản hồi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Hide Modal */}
      <Modal
        isOpen={Boolean(hideTarget)}
        onClose={() => setHideTarget(null)}
        title="Ẩn đánh giá"
        description="Đánh giá bị ẩn sẽ không hiển thị trên trang sản phẩm."
      >
        <form onSubmit={handleSubmitHide} className="space-y-4">
          <Textarea
            label="Lý do ẩn"
            required
            rows={3}
            value={hideReason}
            onChange={(e) => {
              setHideReason(e.target.value);
              if (hideError) setHideError('');
            }}
            placeholder="Nhập lý do ẩn đánh giá..."
            error={hideError || undefined}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={() => setHideTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" variant="destructive" isLoading={visibilityMutation.isPending}>
              Ẩn đánh giá
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Reply Confirm Modal */}
      <ConfirmModal
        isOpen={deleteReplyTargetId !== null}
        onClose={() => setDeleteReplyTargetId(null)}
        onConfirm={() => {
          if (deleteReplyTargetId !== null) {
            deleteReplyMutation.mutate(deleteReplyTargetId, {
              onSuccess: () => setDeleteReplyTargetId(null),
            });
          }
        }}
        title="Xóa phản hồi"
        description="Bạn có chắc muốn xóa phản hồi của cửa hàng?"
        variant="destructive"
        confirmLabel="Xóa"
        isLoading={deleteReplyMutation.isPending}
      />
    </div>
  );
};
