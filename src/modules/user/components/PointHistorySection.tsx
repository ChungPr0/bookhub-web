import React, { useState } from 'react';
import {
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';
import { useUserPointsQuery } from '../hooks/useUserQueries';
import { PointTransactionDto, PointTransactionType } from '../types/user.types';
import { formatVND } from '@/core/utils/currency';
import { formatVNDateTime } from '@/core/utils/dateTime';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge, BadgeProps } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { toast } from 'sonner';

export const PointHistorySection: React.FC = () => {
  const [selectedType, setSelectedType] = useState<PointTransactionType | ''>('');
  const [page, setPage] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data, isLoading } = useUserPointsQuery({
    type: selectedType || undefined,
    page,
    size: 10,
  });

  const summary = data?.summary;
  const history = data?.history;
  const items = history?.items || [];
  const pageMeta = history?.page;

  const rewardPoints = summary?.rewardPoints ?? 0;
  const equivalentVnd = summary?.equivalentValueVnd ?? rewardPoints * 100;

  const handleCopyOrderCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Đã sao chép mã đơn ${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getTransactionConfig = (
    tx: PointTransactionDto
  ): { icon: React.ReactNode; variant: NonNullable<BadgeProps['variant']>; badgeText: string } => {
    switch (tx.type) {
      case 'EARN':
        return {
          icon: <ArrowDownLeft className="w-4 h-4 text-emerald-600" />,
          variant: 'success',
          badgeText: 'Tích điểm',
        };
      case 'REDEEM':
        return {
          icon: <ArrowUpRight className="w-4 h-4 text-amber-600" />,
          variant: 'warning',
          badgeText: 'Dùng điểm',
        };
      case 'REFUND':
        return {
          icon: <RotateCcw className="w-4 h-4 text-blue-600" />,
          variant: 'info',
          badgeText: 'Hoàn điểm',
        };
      case 'REVOKE':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
          variant: 'destructive',
          badgeText: 'Thu hồi',
        };
      default:
        return {
          icon: <Coins className="w-4 h-4 text-slate-600" />,
          variant: 'default',
          badgeText: 'Điều chỉnh',
        };
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Card (Clean Blue & White) */}
      <Card className="p-5 bg-blue-50/60 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-white border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-600 block">Điểm thưởng khả dụng</span>
            <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {rewardPoints.toLocaleString('vi-VN')}
              </span>
              <span className="text-xs font-semibold text-blue-700">điểm</span>
              <span className="text-xs text-slate-500">
                ≈ <strong className="text-slate-900 font-mono">{formatVND(equivalentVnd)}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-600 max-w-xs sm:text-right bg-white px-3.5 py-2.5 rounded-lg border border-blue-100">
          <span className="font-semibold block text-slate-900">Quy tắc đổi điểm</span>
          <span>1 điểm = 100 ₫, dùng tối đa 50% giá trị đơn.</span>
        </div>
      </Card>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<PointTransactionType | ''>
          activeKey={selectedType}
          onChange={(val) => {
            setSelectedType(val);
            setPage(0);
          }}
          tabs={[
            { key: '', label: 'Tất cả' },
            { key: 'EARN', label: 'Tích điểm' },
            { key: 'REDEEM', label: 'Dùng điểm' },
            { key: 'REFUND', label: 'Hoàn điểm' },
            { key: 'REVOKE', label: 'Thu hồi' },
            { key: 'ADJUST', label: 'Điều chỉnh' },
          ]}
        />

        {pageMeta && (
          <span className="text-xs text-slate-500 tabular-nums">
            {pageMeta.totalElements} giao dịch
          </span>
        )}
      </div>

      {/* Transaction List */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={5} columns={3} />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Coins className="w-6 h-6" />}
              title="Chưa có lịch sử điểm thưởng"
              description={
                selectedType
                  ? 'Không có giao dịch phù hợp với bộ lọc.'
                  : 'Điểm thưởng sẽ được ghi nhận sau khi đơn hàng hoàn thành.'
              }
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((tx) => {
              const cfg = getTransactionConfig(tx);
              const pointsDisplay = tx.points ?? tx.amount ?? 0;
              const formattedPoints = pointsDisplay > 0 ? `+${pointsDisplay}` : `${pointsDisplay}`;

              return (
                <div
                  key={tx.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-blue-50/30 transition-colors duration-150"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                      {cfg.icon}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={cfg.variant}>{cfg.badgeText}</Badge>

                        {tx.orderCode && (
                          <button
                            type="button"
                            onClick={() => handleCopyOrderCode(tx.orderCode!)}
                            className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer transition-colors duration-150"
                            title="Sao chép mã đơn"
                          >
                            <span>{tx.orderCode}</span>
                            {copiedCode === tx.orderCode ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-400" />
                            )}
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-slate-800 font-medium">
                        {tx.note || tx.description || 'Giao dịch điểm thưởng'}
                      </p>

                      <p className="text-2xs text-slate-400 font-mono">
                        {formatVNDateTime(tx.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-baseline sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 shrink-0">
                    <span
                      className={`text-sm font-bold font-mono tabular-nums ${
                        pointsDisplay > 0 ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {formattedPoints} điểm
                    </span>
                    <span className="text-2xs text-slate-500 font-mono">
                      Số dư: <strong className="text-slate-800">{tx.balanceAfter}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {pageMeta && pageMeta.totalPages > 1 && (
          <div className="px-4 py-2 border-t border-slate-200 bg-slate-50/50">
            <Pagination page={pageMeta} onPageChange={(p) => setPage(p)} className="py-1" />
          </div>
        )}
      </Card>
    </div>
  );
};
