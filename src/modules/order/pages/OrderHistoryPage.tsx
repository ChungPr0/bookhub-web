import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, ArrowRight, Search } from 'lucide-react';
import { useOrdersQuery, useOrderStatusCountsQuery } from '../hooks/useOrderQueries';
import { OrderStatus, OrderStatusCountResponse } from '../types/order.types';
import { formatVND } from '@/core/utils/currency';
import { formatVNDateTime } from '@/core/utils/dateTime';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabOption } from '@/components/ui/Tabs';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

type StatusTabKey = 'ALL' | OrderStatus;

const STATUS_TABS: Array<{
  key: StatusTabKey;
  label: string;
  countKey: keyof OrderStatusCountResponse;
}> = [
  { key: 'ALL', label: 'Tất cả', countKey: 'ALL' },
  { key: 'PENDING', label: 'Chờ xác nhận', countKey: 'PENDING' },
  { key: 'CONFIRMED', label: 'Đã xác nhận', countKey: 'CONFIRMED' },
  { key: 'SHIPPING', label: 'Đang giao', countKey: 'SHIPPING' },
  { key: 'COMPLETED', label: 'Hoàn thành', countKey: 'COMPLETED' },
  { key: 'CANCELLED', label: 'Đã hủy', countKey: 'CANCELLED' },
  { key: 'RETURNED', label: 'Trả hàng', countKey: 'RETURNED' },
];

export const OrderHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | undefined>();
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const { data, isLoading } = useOrdersQuery({
    status: selectedStatus,
    keyword: keyword.trim() || undefined,
    page,
    size: 10,
  });
  const { data: statusCounts } = useOrderStatusCountsQuery();

  const orders = data?.items || [];
  const pageMetadata = data?.page;

  const tabOptions: TabOption<StatusTabKey>[] = STATUS_TABS.map((t) => ({
    key: t.key,
    label: t.label,
    count: statusCounts?.[t.countKey],
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Đơn hàng của tôi"
        description="Theo dõi tiến độ vận chuyển và lịch sử mua sắm của bạn tại BookHub"
        actions={
          <div className="w-full sm:w-64">
            <Input
              placeholder="Tìm mã đơn hàng..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        }
      />

      {/* Status Filter Tabs with Counts (ORD-02) */}
      <Tabs
        tabs={tabOptions}
        activeKey={selectedStatus ?? 'ALL'}
        onChange={(key) => {
          setSelectedStatus(key === 'ALL' ? undefined : key);
          setPage(0);
        }}
        variant="pills"
      />

      {/* Orders List (ORD-01) */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((idx) => (
              <Card key={idx} className="p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-5 w-36 rounded-md" />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="w-12 h-16 rounded-lg shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-24" />
                </div>
              </Card>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Package className="w-6 h-6" />}
            title="Không tìm thấy đơn hàng nào"
            description="Bạn chưa có đơn hàng nào phù hợp với bộ lọc hiện tại."
            actionLabel="Mua sách ngay"
            onAction={() => navigate('/books')}
          />
        ) : (
          orders.map((ord) => (
            <Card
              key={ord.id}
              className="p-5 space-y-4 hover:border-blue-300 transition-colors duration-150"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 font-mono">#{ord.orderCode}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">{formatVNDateTime(ord.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge domain="payment" status={ord.paymentStatus} dot={false} />
                  <StatusBadge domain="order" status={ord.status} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={ord.firstItem?.thumbnailUrl || FALLBACK_IMAGE}
                    alt={ord.firstItem?.title || ord.orderCode}
                    className="w-12 h-16 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-50"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                      {ord.firstItem?.title || `Đơn hàng #${ord.orderCode}`}
                    </h4>
                    <p className="text-2xs text-slate-500 mt-0.5 tabular-nums">
                      {ord.itemCount > 1
                        ? `Và ${ord.itemCount - 1} đầu sách khác • Tổng ${ord.totalQuantity} cuốn`
                        : `Số lượng: ${ord.totalQuantity} cuốn`}
                    </p>
                    <p className="text-3xs text-slate-400 mt-0.5">
                      Thanh toán: {ord.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-3xs text-slate-400 block">Tổng thanh toán</span>
                  <span className="text-sm sm:text-base font-extrabold text-blue-600 tabular-nums">
                    {formatVND(ord.finalAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <Link to={`/me/orders/${ord.orderCode}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Chi tiết
                  </Button>
                </Link>
              </div>
            </Card>
          ))
        )}

        {pageMetadata && pageMetadata.totalPages > 1 && (
          <Pagination page={pageMetadata} onPageChange={(p) => setPage(p)} />
        )}
      </div>
    </div>
  );
};
