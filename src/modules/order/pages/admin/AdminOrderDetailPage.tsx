import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle,
  Truck,
  XCircle,
  Banknote,
  RotateCcw,
  Receipt,
  Clock,
} from 'lucide-react';
import {
  useAdminOrderDetailQuery,
  useAdminOrderHistoryQuery,
  useAdminUpdateOrderStatusMutation,
  useAdminCancelOrderMutation,
  useAdminConfirmPaymentMutation,
  useAdminReturnOrderMutation,
  useAdminRefundOrderMutation,
} from '../../hooks/useAdminOrderQueries';
import { OrderCancelReason } from '../../types/adminOrder.types';
import { OrderStatus } from '../../types/order.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { formatVND } from '@/core/utils/currency';
import { formatVNDateTime } from '@/core/utils/dateTime';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  RETURNED: 'Đã trả hàng',
};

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

export const AdminOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id || 0);
  const user = useAuthStore((s) => s.user);
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const { data: order, isLoading, isError } = useAdminOrderDetailQuery(orderId);
  const { data: histories = [] } = useAdminOrderHistoryQuery(orderId);

  const updateStatusMutation = useAdminUpdateOrderStatusMutation(orderId);
  const cancelMutation = useAdminCancelOrderMutation(orderId);
  const confirmPaymentMutation = useAdminConfirmPaymentMutation(orderId);
  const returnMutation = useAdminReturnOrderMutation(orderId);
  const refundMutation = useAdminRefundOrderMutation(orderId);

  // Modal states
  const [statusModalTarget, setStatusModalTarget] = useState<OrderStatus | null>(null);
  const [statusNote, setStatusNote] = useState('');

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState<OrderCancelReason>('OUT_OF_STOCK');
  const [cancelNote, setCancelNote] = useState('');

  const [isConfirmPayOpen, setIsConfirmPayOpen] = useState(false);
  const [bankRef, setBankRef] = useState('');
  const [bankNote, setBankNote] = useState('');

  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [returnRestock, setReturnRestock] = useState(true);

  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [refundMethod, setRefundMethod] = useState('BANK_TRANSFER');
  const [refundRef, setRefundRef] = useState('');
  const [refundNote, setRefundNote] = useState('');

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-14 w-80 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <EmptyState
        title="Không tìm thấy đơn hàng"
        description="Đơn hàng không tồn tại."
      />
    );
  }

  const actions = order.allowedActions || [];

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        title={`Đơn hàng #${order.orderCode}`}
        description={`Tạo lúc ${formatVNDateTime(order.createdAt)} • Phiên bản v${order.version}`}
        breadcrumb={
          <Breadcrumb
            homeTo="/admin"
            homeLabel="Quản trị"
            items={[
              { label: 'Đơn hàng', to: '/admin/orders' },
              { label: `#${order.orderCode}` },
            ]}
          />
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {actions.includes('CONFIRM') && (
              <Button
                onClick={() => {
                  setStatusNote('');
                  setStatusModalTarget('CONFIRMED');
                }}
                leftIcon={<CheckCircle className="w-4 h-4" />}
              >
                Xác nhận
              </Button>
            )}
            {actions.includes('SHIP') && (
              <Button
                onClick={() => {
                  setStatusNote('');
                  setStatusModalTarget('SHIPPING');
                }}
                leftIcon={<Truck className="w-4 h-4" />}
              >
                Giao hàng
              </Button>
            )}
            {actions.includes('COMPLETE') && (
              <Button
                onClick={() => {
                  setStatusNote('');
                  setStatusModalTarget('COMPLETED');
                }}
                leftIcon={<CheckCircle className="w-4 h-4" />}
              >
                Hoàn tất
              </Button>
            )}
            {isManagerOrAdmin && actions.includes('CONFIRM_PAYMENT') && (
              <Button
                variant="secondary"
                onClick={() => setIsConfirmPayOpen(true)}
                leftIcon={<Banknote className="w-4 h-4" />}
              >
                Duyệt CK
              </Button>
            )}
            {isManagerOrAdmin && actions.includes('RETURN') && (
              <Button
                variant="outline"
                onClick={() => setIsReturnOpen(true)}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Trả hàng
              </Button>
            )}
            {isManagerOrAdmin && actions.includes('REFUND') && (
              <Button
                variant="primary"
                onClick={() => setIsRefundOpen(true)}
                leftIcon={<Receipt className="w-4 h-4" />}
              >
                Hoàn tiền
              </Button>
            )}
            {actions.includes('CANCEL') && (
              <Button
                variant="destructive"
                onClick={() => setIsCancelOpen(true)}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Hủy đơn
              </Button>
            )}
          </div>
        }
      />

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <Card className="p-5 space-y-2.5">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">Trạng thái</p>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Vận đơn:</span>
            <StatusBadge domain="order" status={order.status} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Thanh toán:</span>
            <StatusBadge domain="payment" status={order.paymentStatus} />
          </div>
          <p className="text-slate-600 pt-1">
            Phương thức: <strong className="text-slate-900">{order.paymentMethod?.name || '—'}</strong>
          </p>
          {order.cancelReason && (
            <p className="text-rose-600 pt-1">
              Lý do hủy: {CANCEL_REASON_LABELS[order.cancelReason] || order.cancelReason}
            </p>
          )}
        </Card>

        <Card className="p-5 space-y-1.5">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">Người nhận hàng</p>
          <p className="font-bold text-slate-800">{order.receiver.name}</p>
          <p className="font-mono text-slate-600">{order.receiver.phone}</p>
          <p className="text-slate-600 leading-relaxed">{order.receiver.address}</p>
          {order.note && <p className="text-slate-400 italic">Ghi chú: {order.note}</p>}
        </Card>

        <Card className="p-5 space-y-2 tabular-nums">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">
            Tài chính &amp; Lợi nhuận gộp
          </p>
          <div className="flex justify-between">
            <span className="text-slate-500">Tổng thu khách:</span>
            <span className="font-bold text-blue-600">{formatVND(order.pricing.finalAmount)}</span>
          </div>
          {typeof order.pricing.totalCost === 'number' && (
            <div className="flex justify-between">
              <span className="text-slate-500">Tổng giá vốn:</span>
              <span className="font-semibold text-slate-800">
                {formatVND(order.pricing.totalCost)}
              </span>
            </div>
          )}
          {typeof (order.pricing.grossProfit ?? order.pricing.estimatedGrossProfit) === 'number' && (
            <div className="flex justify-between">
              <span className="text-slate-500">Lợi nhuận gộp:</span>
              <span className="font-bold text-emerald-600">
                {formatVND((order.pricing.grossProfit ?? order.pricing.estimatedGrossProfit) as number)}
              </span>
            </div>
          )}
        </Card>
      </div>

      {/* Items Table with COGS & Gross Profit */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
          Chi tiết sản phẩm ({order.items.length} đầu sách)
        </div>
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Sách</TableHead>
              <TableHead className="text-right">SL</TableHead>
              <TableHead className="text-right">Đơn giá</TableHead>
              <TableHead className="text-right">Thành tiền</TableHead>
              <TableHead className="text-right">Giá vốn</TableHead>
              <TableHead className="text-right">Lợi nhuận gộp</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-semibold text-slate-900">{item.title}</TableCell>
                <TableCell className="text-right font-semibold">{item.quantity}</TableCell>
                <TableCell className="text-right">{formatVND(item.unitPrice)}</TableCell>
                <TableCell className="text-right font-bold">{formatVND(item.lineTotal)}</TableCell>
                <TableCell className="text-right text-slate-500">
                  {typeof item.costAmount === 'number' ? formatVND(item.costAmount) : '—'}
                </TableCell>
                <TableCell className="text-right font-bold text-emerald-600">
                  {typeof item.grossProfit === 'number' ? formatVND(item.grossProfit) : '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Payment & Refund Records */}
      {order.payments && order.payments.length > 0 && (
        <Card className="overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
            Lịch sử thanh toán &amp; Hoàn tiền ({order.payments.length} giao dịch)
          </div>
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Phương thức</TableHead>
                <TableHead>Mã giao dịch</TableHead>
                <TableHead className="text-right">Số tiền</TableHead>
                <TableHead className="text-center">Trạng thái</TableHead>
                <TableHead>Thời gian</TableHead>
              </tr>
            </TableHeader>
            <TableBody className="tabular-nums text-xs">
              {order.payments.map((p) => {
                const methodCode = p.method || p.paymentMethod || 'N/A';
                const isRefund = p.status === 'REFUNDED' || p.amount < 0;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-semibold text-slate-900">
                      {methodCode}
                      {p.bankCode ? (
                        <span className="ml-1.5 text-2xs font-mono text-slate-400">
                          ({p.bankCode})
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-slate-700">
                      {p.transactionRef || p.providerTransactionNo || '—'}
                    </TableCell>
                    <TableCell
                      className={`text-right font-bold ${
                        isRefund ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatVND(p.amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={
                          p.status === 'SUCCESS'
                            ? 'success'
                            : p.status === 'REFUNDED'
                              ? 'info'
                              : p.status === 'FAILED'
                                ? 'destructive'
                                : 'outline'
                        }
                        size="sm"
                        dot
                      >
                        {p.status === 'SUCCESS'
                          ? 'Thành công'
                          : p.status === 'REFUNDED'
                            ? 'Đã hoàn tiền'
                            : p.status === 'FAILED'
                              ? 'Thất bại'
                              : p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-500">
                      {p.paidAt || p.createdAt ? formatVNDateTime((p.paidAt || p.createdAt)!) : '—'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Status History */}
      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Lịch sử thay đổi trạng thái
        </h3>
        {histories.length === 0 ? (
          <p className="text-xs text-slate-400">Chưa có lịch sử ghi nhận.</p>
        ) : (
          <ol className="space-y-3 text-xs">
            {histories.map((h) => {
              const actorLabel =
                h.changedByName ||
                (typeof h.changedBy === 'string'
                  ? h.changedBy
                  : h.changedBy?.fullName
                    ? `${h.changedBy.fullName}${h.changedBy.role ? ` (${h.changedBy.role})` : ''}`
                    : h.actorType === 'CUSTOMER'
                      ? 'Khách hàng'
                      : h.actorType === 'SYSTEM'
                        ? 'Hệ thống'
                        : null);
              const fromLabel = h.fromStatus
                ? ORDER_STATUS_LABELS[h.fromStatus as OrderStatus] || h.fromStatus
                : null;
              const toLabel = ORDER_STATUS_LABELS[h.toStatus as OrderStatus] || h.toStatus;
              return (
                <li key={h.id} className="flex items-start gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-800">
                        {fromLabel ? `${fromLabel} → ` : ''}
                        {toLabel}
                      </span>
                      <span className="text-slate-400">{formatVNDateTime(h.createdAt)}</span>
                      {actorLabel && (
                        <span className="text-2xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                          {actorLabel}
                        </span>
                      )}
                    </div>
                    {h.note && <p className="text-2xs text-slate-500">{h.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      {/* Update Status Modal */}
      <Modal
        isOpen={Boolean(statusModalTarget)}
        onClose={() => setStatusModalTarget(null)}
        title={`Chuyển trạng thái sang ${statusModalTarget ? ORDER_STATUS_LABELS[statusModalTarget] : ''}`}
      >
        <div className="space-y-4">
          <Textarea
            label="Ghi chú vận hành (tùy chọn)"
            rows={3}
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="VD: Đã bàn giao cho đơn vị vận chuyển..."
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setStatusModalTarget(null)}>
              Hủy
            </Button>
            <Button
              isLoading={updateStatusMutation.isPending}
              onClick={() => {
                if (!statusModalTarget) return;
                updateStatusMutation.mutate(
                  {
                    status: statusModalTarget,
                    note: statusNote.trim() || undefined,
                    version: order.version,
                  },
                  { onSuccess: () => setStatusModalTarget(null) }
                );
              }}
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>

      {/* Cancel Order Modal */}
      <Modal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        title="Hủy đơn hàng"
      >
        <div className="space-y-4">
          <Select
            label="Lý do hủy đơn"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value as OrderCancelReason)}
            options={[
              { label: 'Hết hàng', value: 'OUT_OF_STOCK' },
              { label: 'Theo yêu cầu khách hàng', value: 'CUSTOMER_REQUEST' },
              { label: 'Không liên hệ được khách', value: 'UNREACHABLE_CUSTOMER' },
              { label: 'Giao hàng thất bại', value: 'DELIVERY_FAILED' },
              { label: 'Nghi ngờ gian lận', value: 'SUSPECTED_FRAUD' },
              { label: 'Lý do khác', value: 'OTHER' },
            ]}
          />
          <Textarea
            label="Ghi chú chi tiết"
            rows={3}
            value={cancelNote}
            onChange={(e) => setCancelNote(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsCancelOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="destructive"
              isLoading={cancelMutation.isPending}
              onClick={() =>
                cancelMutation.mutate(
                  {
                    reason: cancelReason,
                    note: cancelNote.trim() || undefined,
                    version: order.version,
                  },
                  { onSuccess: () => setIsCancelOpen(false) }
                )
              }
            >
              Xác nhận hủy
            </Button>
          </div>
        </div>
      </Modal>

      {/* Bank Transfer Confirmation Modal */}
      <Modal
        isOpen={isConfirmPayOpen}
        onClose={() => setIsConfirmPayOpen(false)}
        title="Xác nhận nhận tiền chuyển khoản"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Số tiền cần đối khớp: <strong className="text-blue-600">{formatVND(order.pricing.finalAmount)}</strong>
          </p>
          <Input
            label="Mã giao dịch sao kê ngân hàng"
            required
            value={bankRef}
            onChange={(e) => setBankRef(e.target.value)}
            placeholder="FT2628091245678"
          />
          <Textarea
            label="Ghi chú kế toán"
            rows={2}
            value={bankNote}
            onChange={(e) => setBankNote(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsConfirmPayOpen(false)}>
              Hủy
            </Button>
            <Button
              disabled={!bankRef.trim()}
              isLoading={confirmPaymentMutation.isPending}
              onClick={() =>
                confirmPaymentMutation.mutate(
                  {
                    amountReceived: order.pricing.finalAmount,
                    bankTransactionRef: bankRef.trim(),
                    note: bankNote.trim() || undefined,
                  },
                  { onSuccess: () => setIsConfirmPayOpen(false) }
                )
              }
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>

      {/* Return Order Modal */}
      <Modal
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        title="Tiếp nhận trả hàng"
      >
        <div className="space-y-4">
          <Textarea
            label="Lý do trả hàng"
            required
            rows={3}
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="VD: Sách bị lỗi in ấn từ NXB..."
          />
          <Checkbox
            checked={returnRestock}
            onChange={(e) => setReturnRestock(e.target.checked)}
            label="Nhập trả sách lại vào tồn kho"
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsReturnOpen(false)}>
              Hủy
            </Button>
            <Button
              disabled={!returnReason.trim()}
              isLoading={returnMutation.isPending}
              onClick={() =>
                returnMutation.mutate(
                  {
                    reason: returnReason.trim(),
                    restock: returnRestock,
                    version: order.version,
                  },
                  { onSuccess: () => setIsReturnOpen(false) }
                )
              }
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>

      {/* Refund Modal */}
      <Modal
        isOpen={isRefundOpen}
        onClose={() => setIsRefundOpen(false)}
        title="Ghi nhận hoàn tiền"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Số tiền hoàn trả: <strong className="text-blue-600">{formatVND(order.pricing.finalAmount)}</strong>
          </p>
          <Select
            label="Phương thức hoàn tiền"
            value={refundMethod}
            onChange={(e) => setRefundMethod(e.target.value)}
            options={[
              { label: 'Chuyển khoản ngân hàng', value: 'BANK_TRANSFER' },
              { label: 'Hoàn qua VNPAY', value: 'VNPAY' },
            ]}
          />
          <Input
            label="Mã giao dịch hoàn tiền"
            required
            value={refundRef}
            onChange={(e) => setRefundRef(e.target.value)}
            placeholder="REFUND-VCB-998811"
          />
          <Textarea
            label="Ghi chú kế toán"
            rows={2}
            value={refundNote}
            onChange={(e) => setRefundNote(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsRefundOpen(false)}>
              Hủy
            </Button>
            <Button
              disabled={!refundRef.trim()}
              isLoading={refundMutation.isPending}
              onClick={() =>
                refundMutation.mutate(
                  {
                    refundAmount: order.pricing.finalAmount,
                    refundMethod,
                    refundTransactionRef: refundRef.trim(),
                    note: refundNote.trim() || undefined,
                  },
                  { onSuccess: () => setIsRefundOpen(false) }
                )
              }
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
