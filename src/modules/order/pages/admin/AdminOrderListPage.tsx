import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, AlertCircle, X } from 'lucide-react';
import {
  useAdminOrderListQuery,
  useAdminOrderStatusCountsQuery,
} from '../../hooks/useAdminOrderQueries';
import { OrderStatus, PaymentMethodCode, PaymentStatus } from '../../types/order.types';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs, TabOption } from '@/components/ui/Tabs';
import {
  DataTableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { formatVND } from '@/core/utils/currency';
import { formatVNDateTime } from '@/core/utils/dateTime';

type OrderStatusTabKey = 'ALL' | OrderStatus;

const STATUS_TABS: Array<{
  key: OrderStatusTabKey;
  label: string;
  countKey: OrderStatusTabKey;
}> = [
  { key: 'ALL', label: 'Tất cả', countKey: 'ALL' },
  { key: 'PENDING', label: 'Chờ xác nhận', countKey: 'PENDING' },
  { key: 'CONFIRMED', label: 'Đã xác nhận', countKey: 'CONFIRMED' },
  { key: 'SHIPPING', label: 'Đang giao', countKey: 'SHIPPING' },
  { key: 'COMPLETED', label: 'Hoàn thành', countKey: 'COMPLETED' },
  { key: 'CANCELLED', label: 'Đã hủy', countKey: 'CANCELLED' },
  { key: 'RETURNED', label: 'Trả hàng', countKey: 'RETURNED' },
];

export const AdminOrderListPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | undefined>();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodCode | undefined>();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useAdminOrderListQuery({
    keyword: keyword.trim() || undefined,
    status,
    paymentStatus,
    paymentMethod,
    page,
    size: 15,
  });
  const { data: counts } = useAdminOrderStatusCountsQuery();

  const orders = data?.items || [];
  const pageMetadata = data?.page;
  const attention = counts?.needsAttention;

  const isBankTransferFilterActive =
    status === 'PENDING' && paymentMethod === 'BANK_TRANSFER' && paymentStatus === 'UNPAID';
  const isRefundFilterActive = paymentStatus === 'REFUND_PENDING';
  const hasActiveFilters = Boolean(keyword.trim() || status || paymentStatus || paymentMethod);

  const resetAllFilters = () => {
    setKeyword('');
    setStatus(undefined);
    setPaymentStatus(undefined);
    setPaymentMethod(undefined);
    setPage(0);
  };

  const tabOptions: TabOption<OrderStatusTabKey>[] = STATUS_TABS.map((t) => ({
    key: t.key,
    label: t.label,
    count: counts?.[t.countKey],
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý đơn hàng"
        description="Tra cứu, xác nhận đơn hàng, duyệt chuyển khoản và xử lý trả hàng / hoàn tiền"
      />

      {/* Needs Attention Alerts */}
      {attention && (attention.unpaidBankTransfer > 0 || attention.refundPending > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {attention.unpaidBankTransfer > 0 && (
            <button
              type="button"
              onClick={() => {
                if (isBankTransferFilterActive) {
                  setStatus(undefined);
                  setPaymentMethod(undefined);
                  setPaymentStatus(undefined);
                } else {
                  setStatus('PENDING');
                  setPaymentMethod('BANK_TRANSFER');
                  setPaymentStatus('UNPAID');
                }
                setPage(0);
              }}
              className={`flex items-center justify-between p-4 rounded-xl bg-amber-50 border text-amber-900 hover:bg-amber-100/80 transition-colors duration-150 cursor-pointer text-left ${
                isBankTransferFilterActive
                  ? 'border-amber-500 ring-2 ring-amber-200'
                  : 'border-amber-200'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="font-bold">Đơn chuyển khoản chờ duyệt tiền</p>
                  <p className="text-2xs text-amber-700">
                    {isBankTransferFilterActive
                      ? 'Đang lọc — bấm lại để bỏ lọc'
                      : 'Bấm để lọc nhanh các đơn cần xác nhận'}
                  </p>
                </div>
              </div>
              <span className="text-lg font-bold tabular-nums">{attention.unpaidBankTransfer}</span>
            </button>
          )}
          {attention.refundPending > 0 && (
            <button
              type="button"
              onClick={() => {
                if (isRefundFilterActive) {
                  setPaymentStatus(undefined);
                } else {
                  setPaymentStatus('REFUND_PENDING');
                  setPaymentMethod(undefined);
                  setStatus(undefined);
                }
                setPage(0);
              }}
              className={`flex items-center justify-between p-4 rounded-xl bg-rose-50 border text-rose-900 hover:bg-rose-100/80 transition-colors duration-150 cursor-pointer text-left ${
                isRefundFilterActive ? 'border-rose-500 ring-2 ring-rose-200' : 'border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <p className="font-bold">Đơn đang chờ hoàn tiền</p>
                  <p className="text-2xs text-rose-700">
                    {isRefundFilterActive
                      ? 'Đang lọc — bấm lại để bỏ lọc'
                      : 'Bấm để lọc nhanh các đơn chờ hoàn tiền'}
                  </p>
                </div>
              </div>
              <span className="text-lg font-bold tabular-nums">{attention.refundPending}</span>
            </button>
          )}
        </div>
      )}

      {/* Status Tabs with Counts */}
      <Tabs
        tabs={tabOptions}
        activeKey={status ?? 'ALL'}
        onChange={(key) => {
          setStatus(key === 'ALL' ? undefined : key);
          setPage(0);
        }}
        variant="pills"
      />

      {/* Filter bar */}
      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Tìm mã đơn, tên hoặc SĐT người nhận..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={paymentStatus || ''}
            onChange={(e) => {
              setPaymentStatus((e.target.value as PaymentStatus) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả thanh toán', value: '' },
              { label: 'Chưa thanh toán', value: 'UNPAID' },
              { label: 'Đã thanh toán', value: 'PAID' },
              { label: 'Chờ hoàn tiền', value: 'REFUND_PENDING' },
              { label: 'Đã hoàn tiền', value: 'REFUNDED' },
              { label: 'Thất bại', value: 'FAILED' },
            ]}
          />
        </div>

        <div className="w-full sm:w-48">
          <Select
            value={paymentMethod || ''}
            onChange={(e) => {
              setPaymentMethod((e.target.value as PaymentMethodCode) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả phương thức', value: '' },
              { label: 'COD', value: 'COD' },
              { label: 'Chuyển khoản', value: 'BANK_TRANSFER' },
              { label: 'VNPAY', value: 'VNPAY' },
            ]}
          />
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={resetAllFilters}
            leftIcon={<X className="w-4 h-4" />}
          >
            Xóa lọc
          </Button>
        )}
      </FilterBar>

      {/* Table */}
      <DataTableContainer
        isLoading={isLoading}
        isEmpty={orders.length === 0}
        skeletonColumns={8}
        skeletonRows={8}
        emptyTitle="Không tìm thấy đơn hàng nào"
        emptyDescription="Chưa có đơn hàng nào phù hợp với bộ lọc hiện tại."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Mã đơn</TableHead>
              <TableHead>Người nhận</TableHead>
              <TableHead>Ngày đặt</TableHead>
              <TableHead className="text-right">SL</TableHead>
              <TableHead className="text-right">Tổng tiền</TableHead>
              <TableHead className="text-center">Thanh toán</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {orders.map((ord) => (
              <TableRow key={ord.id}>
                <TableCell className="font-mono font-bold text-slate-900">
                  <Link
                    to={`/admin/orders/${ord.id}`}
                    className="hover:text-blue-600 transition-colors duration-150"
                  >
                    #{ord.orderCode}
                  </Link>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-900">{ord.receiverName}</p>
                  <p className="text-2xs font-mono text-slate-400">{ord.receiverPhone}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatVNDateTime(ord.createdAt)}</TableCell>
                <TableCell className="text-right font-semibold">{ord.totalQuantity}</TableCell>
                <TableCell className="text-right font-bold text-blue-600">
                  {formatVND(ord.finalAmount)}
                </TableCell>
                <TableCell className="text-center">
                  <div className="space-y-1 flex flex-col items-center">
                    <StatusBadge domain="payment" status={ord.paymentStatus} dot={false} />
                    <span className="text-3xs text-slate-400">{ord.paymentMethod}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="order" status={ord.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Link to={`/admin/orders/${ord.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                    >
                      Xử lý
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
};
