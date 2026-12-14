import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Edit3, Trash2, Clock, CheckCircle2 } from 'lucide-react';
import {
  usePendingReviewsQuery,
  useMyReviewsQuery,
  useDeleteReviewMutation,
} from '../hooks/useReviewQueries';
import { CustomerReviewItemDto, PendingReviewItemDto } from '../types/review.types';
import { WriteReviewModal } from '@/modules/catalog/components/WriteReviewModal';
import { formatVNDateTime } from '@/core/utils/dateTime';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

type ReviewTab = 'pending' | 'submitted';

export const CustomerReviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ReviewTab>('pending');
  const [pendingPage, setPendingPage] = useState(0);
  const [submittedPage, setSubmittedPage] = useState(0);

  const [reviewingPending, setReviewingPending] = useState<PendingReviewItemDto | null>(null);
  const [editingReview, setEditingReview] = useState<CustomerReviewItemDto | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);

  const { data: pendingData, isLoading: isLoadingPending } = usePendingReviewsQuery(
    pendingPage,
    10
  );
  const { data: myReviewsData, isLoading: isLoadingMine } = useMyReviewsQuery(
    submittedPage,
    10
  );
  const deleteReviewMutation = useDeleteReviewMutation();

  const pendingItems = pendingData?.items || [];
  const pendingCount = pendingData?.page?.totalElements ?? pendingItems.length;
  const submittedItems = myReviewsData?.items || [];
  const submittedCount = myReviewsData?.page?.totalElements ?? submittedItems.length;

  const isModalOpen = Boolean(reviewingPending || editingReview);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Đánh giá của tôi"
        description="Đánh giá sách đã mua trong vòng 30 ngày kể từ khi hoàn thành đơn."
      />

      <Tabs<ReviewTab>
        tabs={[
          {
            key: 'pending',
            label: 'Chờ đánh giá',
            icon: <Clock className="w-4 h-4" />,
            count: pendingCount,
          },
          {
            key: 'submitted',
            label: 'Đã đánh giá',
            icon: <MessageSquare className="w-4 h-4" />,
            count: submittedCount,
          },
        ]}
        activeKey={activeTab}
        onChange={setActiveTab}
      />

      {/* TAB 1: PENDING */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {isLoadingPending ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <Card key={idx} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 flex-1">
                    <Skeleton className="w-14 h-20 rounded-lg shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-28 rounded-lg shrink-0" />
                </Card>
              ))}
            </div>
          ) : pendingItems.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="w-6 h-6" />}
              title="Không có sách chờ đánh giá"
              description="Bạn đã đánh giá hết các sách đã mua gần đây."
              actionLabel="Xem đơn hàng"
              onAction={() => navigate('/me/orders')}
            />
          ) : (
            pendingItems.map((item) => (
              <Card
                key={`${item.orderId}-${item.book.id}`}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.book.thumbnailUrl || FALLBACK_IMAGE}
                    alt={item.book.title}
                    className="w-14 h-20 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-50"
                  />
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/books/${item.book.slug}`}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 line-clamp-1 transition-colors duration-150"
                    >
                      {item.book.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Đơn:{' '}
                      <Link
                        to={`/me/orders/${item.orderCode}`}
                        className="font-mono font-semibold text-blue-600 hover:underline"
                      >
                        #{item.orderCode}
                      </Link>
                    </p>
                    <p className="text-2xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Hạn: {formatVNDateTime(item.reviewDeadline)}
                    </p>
                  </div>
                </div>

                <Button
                  variant="primary"
                  onClick={() => setReviewingPending(item)}
                  leftIcon={<Star className="w-4 h-4" />}
                  className="shrink-0"
                >
                  Đánh giá
                </Button>
              </Card>
            ))
          )}

          {pendingData?.page && pendingData.page.totalPages > 1 && (
            <Pagination page={pendingData.page} onPageChange={(p) => setPendingPage(p)} />
          )}
        </div>
      )}

      {/* TAB 2: SUBMITTED */}
      {activeTab === 'submitted' && (
        <div className="space-y-4">
          {isLoadingMine ? (
            <div className="space-y-4">
              {[1, 2].map((idx) => (
                <Card key={idx} className="p-4 space-y-3">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <Skeleton className="w-11 h-16 rounded-md shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-12 w-full" />
                </Card>
              ))}
            </div>
          ) : submittedItems.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="w-6 h-6" />}
              title="Chưa có đánh giá"
              description="Chia sẻ cảm nhận về các cuốn sách bạn đã mua."
              actionLabel="Xem kho sách"
              onAction={() => navigate('/books')}
            />
          ) : (
            submittedItems.map((rev) => (
              <Card key={rev.id} className="p-4 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={rev.book.thumbnailUrl || FALLBACK_IMAGE}
                      alt={rev.book.title}
                      className="w-11 h-16 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-50"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/books/${rev.book.slug}`}
                        className="text-sm font-bold text-slate-900 hover:text-blue-600 line-clamp-1 transition-colors duration-150"
                      >
                        {rev.book.title}
                      </Link>
                      <p className="text-2xs text-slate-500 mt-0.5">
                        Đơn{' '}
                        <Link
                          to={`/me/orders/${rev.orderCode}`}
                          className="font-mono font-semibold text-blue-600 hover:underline"
                        >
                          #{rev.orderCode}
                        </Link>{' '}
                        • {formatVNDateTime(rev.createdAt)}
                      </p>
                    </div>
                  </div>

                  <StatusBadge domain="review" status={rev.status} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= rev.rating ? 'fill-current' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  {rev.content ? (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {rev.content}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Không có nhận xét.</p>
                  )}

                  {rev.status === 'HIDDEN' && rev.hiddenReason && (
                    <Alert variant="error" title="Lý do ẩn">
                      {rev.hiddenReason}
                    </Alert>
                  )}

                  {rev.adminReply && (
                    <Alert variant="info" title="Phản hồi từ BookHub">
                      <p className="text-slate-700">{rev.adminReply.content}</p>
                      <p className="text-2xs text-blue-600 mt-1">
                        {formatVNDateTime(rev.adminReply.repliedAt)}
                      </p>
                    </Alert>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-2xs">
                  <span className="text-slate-400">
                    {rev.canEdit && rev.editDeadline
                      ? `Hạn sửa/xóa: ${formatVNDateTime(rev.editDeadline)}`
                      : 'Đã hết hạn chỉnh sửa'}
                  </span>

                  {rev.canEdit && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingReview(rev)}
                        leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => setDeletingReviewId(rev.id)}
                        leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      >
                        Xóa
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}

          {myReviewsData?.page && myReviewsData.page.totalPages > 1 && (
            <Pagination page={myReviewsData.page} onPageChange={(p) => setSubmittedPage(p)} />
          )}
        </div>
      )}

      {isModalOpen && (
        <WriteReviewModal
          isOpen={isModalOpen}
          onClose={() => {
            setReviewingPending(null);
            setEditingReview(null);
          }}
          bookId={reviewingPending ? reviewingPending.book.id : editingReview!.book.id}
          bookSlug={reviewingPending ? reviewingPending.book.slug : editingReview!.book.slug}
          bookTitle={reviewingPending ? reviewingPending.book.title : editingReview!.book.title}
          orderCode={reviewingPending ? reviewingPending.orderCode : editingReview?.orderCode}
          editingReview={
            editingReview
              ? {
                  id: editingReview.id,
                  rating: editingReview.rating,
                  content: editingReview.content,
                }
              : null
          }
        />
      )}

      <ConfirmModal
        isOpen={deletingReviewId !== null}
        onClose={() => setDeletingReviewId(null)}
        onConfirm={() => {
          if (deletingReviewId !== null) {
            deleteReviewMutation.mutate(deletingReviewId, {
              onSuccess: () => setDeletingReviewId(null),
            });
          }
        }}
        title="Xóa đánh giá"
        description="Bạn có chắc muốn xóa bài đánh giá này?"
        variant="destructive"
        confirmLabel="Xóa"
        isLoading={deleteReviewMutation.isPending}
      />
    </div>
  );
};
