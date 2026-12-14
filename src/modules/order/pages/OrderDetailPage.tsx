import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  XCircle,
  CheckCircle,
  RotateCcw,
  ShoppingBag,
  Truck,
  Star,
  Clock,
} from 'lucide-react';
import {
  useOrderDetailQuery,
  useCancelOrderMutation,
  useConfirmReceivedMutation,
  useRetryPaymentMutation,
  useReorderMutation,
  useShippingTrackingQuery,
} from '../hooks/useOrderQueries';
import { OrderItemDto } from '../types/order.types';
import { OrderTimeline } from '../components/OrderTimeline';
import { WriteReviewModal } from '@/modules/catalog/components/WriteReviewModal';
import { formatVND } from '@/core/utils/currency';
import { formatVNDateTime } from '@/core/utils/dateTime';
import { maskPhone } from '@/core/utils/masking';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

const CANCEL_REASONS: Array<{ value: string; label: string }> = [
  { value: 'CHANGE_OF_MIND', label: 'Thay đổi ý định mua hàng' },
  { value: 'WRONG_ADDRESS', label: 'Muốn đổi địa chỉ / SĐT nhận hàng' },
  { value: 'FOUND_CHEAPER', label: 'Tìm thấy giá hoặc ưu đãi tốt hơn' },
  { value: 'ORDERED_BY_MISTAKE', label: 'Đặt nhầm sản phẩm hoặc số lượng' },
  { value: 'OTHER', label: 'Lý do khác' },
];

const CANCEL_REASON_LABELS: Record<string, string> = {
  CHANGE_OF_MIND: 'Thay đổi ý định mua hàng',
  WRONG_ADDRESS: 'Muốn đổi địa chỉ / SĐT nhận hàng',
  FOUND_CHEAPER: 'Tìm thấy giá hoặc ưu đãi tốt hơn',
  ORDERED_BY_MISTAKE: 'Đặt nhầm sản phẩm hoặc số lượng',
  OUT_OF_STOCK: 'Hết hàng trong kho',
  CUSTOMER_REQUEST: 'Theo yêu cầu khách hàng',
  UNREACHABLE_CUSTOMER: 'Không liên hệ được khách hàng',
  DELIVERY_FAILED: 'Giao hàng thất bại',
  SUSPECTED_FRAUD: 'Nghi ngờ gian lận',
  PAYMENT_TIMEOUT: 'Quá hạn thanh toán',
  OTHER: 'Lý do khác',
};

export const OrderDetailPage: React.FC = () => {
  const { orderCode = '' } = useParams<{ orderCode: string }>();
  const navigate = useNavigate();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState(CANCEL_REASONS[0].value);
  const [cancelReasonNote, setCancelReasonNote] = useState('');
  const [reviewingItem, setReviewingItem] = useState<OrderItemDto | null>(null);

  const { data: order, isLoading, isError } = useOrderDetailQuery(orderCode);
  const { data: tracking } = useShippingTrackingQuery(orderCode);

  const cancelMutation = useCancelOrderMutation(orderCode);
  const confirmReceivedMutation = useConfirmReceivedMutation(orderCode);
  const retryPaymentMutation = useRetryPaymentMutation(orderCode);
  const reorderMutation = useReorderMutation();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="space-y-2 pb-4 border-b border-slate-200">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-64" />
        </div>
        <Skeleton className="h-36 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <EmptyState
        title="Không tìm thấy đơn hàng"
        description="Đơn hàng không tồn tại hoặc bạn không có quyền truy cập."
        actionLabel="Quay lại danh sách đơn"
        onAction={() => navigate('/me/orders')}
      />
    );
  }

  const allowedActions = order.allowedActions || [];

  const handleConfirmCancel = () => {
    cancelMutation.mutate(
      {
        reason: selectedCancelReason,
        reasonNote: cancelReasonNote.trim() || undefined,
      },
      {
        onSuccess: () => {
          setIsCancelModalOpen(false);
          setCancelReasonNote('');
        },
      }
    );
  };

  const handleReorder = () => {
    reorderMutation.mutate(order.orderCode, {
      onSuccess: (report) => {
        if (report.totalAdded > 0) {
          navigate('/cart');
        }
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <PageHeader
        title={`Đơn hàng #${order.orderCode}`}
        description={`Đặt lúc ${formatVNDateTime(order.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge domain="order" status={order.status} size="md" />
            {allowedActions.includes('CANCEL') && (
              <Button
                variant="destructive"
                onClick={() => setIsCancelModalOpen(true)}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Hủy đơn
              </Button>
            )}

            {allowedActions.includes('CONFIRM_RECEIVED') && (
              <Button
                variant="primary"
                onClick={() => confirmReceivedMutation.mutate()}
                isLoading={confirmReceivedMutation.isPending}
                leftIcon={<CheckCircle className="w-4 h-4" />}
              >
                Đã nhận hàng
              </Button>
            )}

            {allowedActions.includes('PAY') && (
              <Button
                variant="primary"
                onClick={() => retryPaymentMutation.mutate(undefined)}
                isLoading={retryPaymentMutation.isPending}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Thanh toán lại
              </Button>
            )}

            {allowedActions.includes('REVIEW') && (
              <Link to="/me/reviews">
                <Button
                  variant="outline"
                  leftIcon={<Star className="w-4 h-4 text-amber-500" />}
                >
                  Đánh giá
                </Button>
              </Link>
            )}

            {allowedActions.includes('REORDER') && (
              <Button
                variant="outline"
                onClick={handleReorder}
                isLoading={reorderMutation.isPending}
                leftIcon={<ShoppingBag className="w-4 h-4" />}
              >
                Mua lại
              </Button>
            )}
          </div>
        }
      />

      {/* Order Timeline Card */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Tiến trình đơn hàng</h3>
        <OrderTimeline events={order.timeline || []} currentStatus={order.status} />
        {order.cancelReason && (
          <Alert variant="error" className="mt-4">
            <span className="font-bold">Lý do hủy đơn:</span>{' '}
            {CANCEL_REASON_LABELS[order.cancelReason] || order.cancelReason}
          </Alert>
        )}
      </Card>

      {/* Shipping Tracking Card */}
      {tracking && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Truck className="w-4 h-4 text-blue-600" /> Hành trình vận chuyển
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">{tracking.carrier}</span>
              {tracking.trackingNumber && (
                <>
                  <span>•</span>
                  <span className="font-mono text-slate-600">{tracking.trackingNumber}</span>
                </>
              )}
            </div>
          </div>

          {tracking.events && tracking.events.length > 0 ? (
            <ol className="relative border-l-2 border-slate-200 ml-2 space-y-4">
              {tracking.events.map((ev, idx) => (
                <li key={`${ev.status}-${idx}`} className="ml-4 relative">
                  <span
                    className={`absolute -left-[23px] top-1 w-3 h-3 rounded-full border-2 border-white ${
                      idx === 0 ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  />
                  <div className="text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-800">{ev.title}</span>
                      <span className="text-2xs text-slate-400">
                        {formatVNDateTime(ev.timestamp)}
                      </span>
                    </div>
                    {ev.description && (
                      <p className="text-2xs text-slate-500 mt-0.5">{ev.description}</p>
                    )}
                    {ev.location && (
                      <p className="text-3xs text-slate-400 mt-0.5">{ev.location}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-xs text-slate-500">
              Đơn hàng đang được chuẩn bị để bàn giao cho đơn vị vận chuyển.
            </p>
          )}
        </Card>
      )}

      {/* Recipient & Payment info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-2.5">
            <MapPin className="w-4 h-4 text-blue-600" /> Thông tin giao hàng
          </div>
          <p className="font-bold text-slate-800">
            {order.receiver.name}{' '}
            <span className="font-mono font-normal text-slate-500">
              ({maskPhone(order.receiver.phone)})
            </span>
          </p>
          <p className="text-slate-600 leading-relaxed">{order.receiver.address}</p>
          {order.note && (
            <p className="text-2xs text-slate-400 italic">Ghi chú: {order.note}</p>
          )}
        </Card>

        <Card className="p-5 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-2.5">
            <CreditCard className="w-4 h-4 text-blue-600" /> Hình thức thanh toán
          </div>
          <p className="font-bold text-slate-800">
            {order.paymentMethod?.name || 'Thanh toán khi nhận hàng'}
          </p>
          <div className="text-slate-600 flex items-center gap-2">
            <span>Trạng thái:</span>
            <StatusBadge domain="payment" status={order.paymentStatus} />
          </div>
          {order.paymentStatus === 'UNPAID' && order.paymentExpiresAt && (
            <p className="text-2xs text-amber-600 flex items-center gap-1 pt-1">
              <Clock className="w-3.5 h-3.5" />
              Hạn thanh toán: {formatVNDateTime(order.paymentExpiresAt)}
            </p>
          )}
        </Card>
      </div>

      {/* Items list & Pricing Breakdown */}
      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          Kiện hàng ({order.items.length} đầu sách)
        </h3>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3.5 text-xs">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={item.thumbnailUrl || FALLBACK_IMAGE}
                  alt={item.title}
                  className="w-11 h-16 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-50"
                />
                <div className="min-w-0 space-y-0.5">
                  {item.slug ? (
                    <Link
                      to={`/books/${item.slug}`}
                      className="font-bold text-slate-800 hover:text-blue-600 line-clamp-1 transition-colors"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <h5 className="font-bold text-slate-800 line-clamp-1">{item.title}</h5>
                  )}
                  <p className="text-2xs text-slate-500 tabular-nums">
                    Số lượng: <strong className="text-slate-700">{item.quantity}</strong> ×{' '}
                    {formatVND(item.unitPrice)}
                  </p>
                  {item.isbn && (
                    <p className="text-3xs text-slate-400 font-mono">ISBN: {item.isbn}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {order.status === 'COMPLETED' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReviewingItem(item)}
                    leftIcon={<Star className="w-3.5 h-3.5 text-amber-500" />}
                  >
                    Đánh giá
                  </Button>
                )}
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatVND(item.lineTotal)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Breakdown */}
        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Tiền hàng:</span>
            <span className="font-medium text-slate-900 tabular-nums">
              {formatVND(order.pricing.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Phí vận chuyển:</span>
            <span className="font-medium text-slate-900 tabular-nums">
              {order.pricing.shippingFee === 0 ? (
                <span className="text-emerald-600">Miễn phí</span>
              ) : (
                formatVND(order.pricing.shippingFee)
              )}
            </span>
          </div>
          {order.pricing.voucherDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>
                Giảm giá voucher{order.pricing.voucherCode ? ` (${order.pricing.voucherCode})` : ''}:
              </span>
              <span className="tabular-nums">-{formatVND(order.pricing.voucherDiscount)}</span>
            </div>
          )}
          {order.pricing.pointsDiscount > 0 && (
            <div className="flex justify-between text-amber-700 font-semibold">
              <span>Giảm giá điểm thưởng ({order.pricing.pointsUsed} điểm):</span>
              <span className="tabular-nums">-{formatVND(order.pricing.pointsDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline text-sm font-black text-blue-600 pt-3 border-t border-slate-100">
            <span className="text-slate-900">Tổng thanh toán:</span>
            <span className="text-lg tabular-nums">{formatVND(order.pricing.finalAmount)}</span>
          </div>
        </div>
      </Card>

      {/* Cancel Order Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Xác nhận hủy đơn"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Vui lòng chọn lý do hủy đơn hàng{' '}
            <span className="font-mono font-bold text-slate-900">#{order.orderCode}</span>. Hành
            động này không thể hoàn tác.
          </p>

          <div className="space-y-2">
            {CANCEL_REASONS.map((reason) => (
              <label
                key={reason.value}
                className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors duration-150 ${
                  selectedCancelReason === reason.value
                    ? 'border-blue-600 bg-blue-50/40 text-slate-900 font-semibold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="cancelReason"
                  checked={selectedCancelReason === reason.value}
                  onChange={() => setSelectedCancelReason(reason.value)}
                  className="accent-blue-600"
                />
                <span>{reason.label}</span>
              </label>
            ))}
          </div>

          <Textarea
            label="Ghi chú thêm (tùy chọn)"
            rows={2}
            value={cancelReasonNote}
            onChange={(e) => setCancelReasonNote(e.target.value)}
            placeholder="Nhập chi tiết lý do hủy..."
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsCancelModalOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmCancel}
              isLoading={cancelMutation.isPending}
            >
              Xác nhận hủy
            </Button>
          </div>
        </div>
      </Modal>

      {/* Write Review Modal from Completed Order (REV-03) */}
      {reviewingItem && (
        <WriteReviewModal
          isOpen={Boolean(reviewingItem)}
          onClose={() => setReviewingItem(null)}
          bookId={reviewingItem.bookId}
          bookSlug={reviewingItem.slug || undefined}
          bookTitle={reviewingItem.title}
          orderCode={order.orderCode}
        />
      )}
    </div>
  );
};
