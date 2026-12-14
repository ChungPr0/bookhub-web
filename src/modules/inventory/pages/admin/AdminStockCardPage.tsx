import React, { useState } from 'react';
import { Plus, ArrowDownLeft, ArrowUpRight, Layers, Package } from 'lucide-react';
import { useInventoryTransactionsQuery } from '../../hooks/useInventoryQueries';
import { InventoryTransactionType } from '../../types/inventory.types';
import { StockAdjustmentModal } from '../../components/StockAdjustmentModal';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  DataTableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { formatVNDateTime } from '@/core/utils/dateTime';

export const AdminStockCardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canAdjust = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [bookIdText, setBookIdText] = useState('');
  const [type, setType] = useState<InventoryTransactionType | undefined>();
  const [page, setPage] = useState(0);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);

  const bookIdNum = bookIdText.trim() ? Number(bookIdText.trim()) : undefined;

  const { data, isLoading } = useInventoryTransactionsQuery({
    bookId: bookIdNum && !Number.isNaN(bookIdNum) ? bookIdNum : undefined,
    type,
    page,
    size: 20,
  });

  const transactions = data?.items || [];
  const summary = data?.summary;
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Thẻ kho điện tử"
        description="Nhật ký biến động xuất/nhập/điều chỉnh tồn kho theo thời gian thực"
        actions={
          canAdjust ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsAdjustOpen(true)}
            >
              Điều chỉnh kho
            </Button>
          ) : undefined
        }
      />

      {/* Filter bar */}
      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Nhập ID sách để xem tổng hợp thẻ kho..."
            type="number"
            value={bookIdText}
            onChange={(e) => {
              setBookIdText(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={type || ''}
            onChange={(e) => {
              setType((e.target.value as InventoryTransactionType) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả loại giao dịch', value: '' },
              { label: 'Nhập kho', value: 'IMPORT' },
              { label: 'Xuất bán', value: 'SALE' },
              { label: 'Hoàn kho hủy đơn', value: 'ORDER_CANCEL' },
              { label: 'Nhập hàng trả', value: 'ORDER_RETURN' },
              { label: 'Điều chỉnh tăng', value: 'ADJUST_IN' },
              { label: 'Điều chỉnh giảm', value: 'ADJUST_OUT' },
            ]}
          />
        </div>
      </FilterBar>

      {/* Book Card Summary when filtered by bookId */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Tồn đầu kỳ"
            value={summary.openingStock ?? 0}
            icon={<Layers className="w-5 h-5" />}
            tone="slate"
          />
          <StatCard
            label="Tổng nhập"
            value={`+${summary.totalIn ?? 0}`}
            icon={<ArrowDownLeft className="w-5 h-5" />}
            tone="emerald"
          />
          <StatCard
            label="Tổng xuất"
            value={`-${summary.totalOut ?? 0}`}
            icon={<ArrowUpRight className="w-5 h-5" />}
            tone="rose"
          />
          <StatCard
            label="Tồn cuối kỳ"
            value={summary.closingStock ?? 0}
            icon={<Package className="w-5 h-5" />}
            tone="blue"
          />
        </div>
      )}

      {/* Table */}
      <DataTableContainer
        isLoading={isLoading}
        isEmpty={transactions.length === 0}
        skeletonColumns={7}
        skeletonRows={8}
        emptyTitle="Chưa có giao dịch kho nào"
        emptyDescription="Không có biến động tồn kho nào phù hợp với bộ lọc hiện tại."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Thời gian</TableHead>
              <TableHead>Loại giao dịch</TableHead>
              <TableHead className="text-right">Biến động</TableHead>
              <TableHead className="text-right">Tồn sau GD</TableHead>
              <TableHead>Chứng từ</TableHead>
              <TableHead>Lý do / Ghi chú</TableHead>
              <TableHead>Người thực hiện</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {transactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="whitespace-nowrap">
                  {formatVNDateTime(tx.createdAt)}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    domain="inventoryTx"
                    status={tx.type === 'ORDER_RETURN' ? 'RETURN' : tx.type}
                    dot={false}
                  />
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  <span className={tx.quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                    {tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity}
                  </span>
                </TableCell>
                <TableCell className="text-right font-bold text-slate-900">
                  {tx.stockAfter}
                </TableCell>
                <TableCell className="font-mono text-2xs text-slate-700">
                  {tx.reference?.code || '—'}
                </TableCell>
                <TableCell className="max-w-xs">
                  {tx.reason && (
                    <span className="font-semibold text-slate-800 mr-1">[{tx.reason}]</span>
                  )}
                  <span className="text-slate-500">{tx.note || '—'}</span>
                </TableCell>
                <TableCell>{tx.createdBy?.fullName || 'Hệ thống'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      <StockAdjustmentModal
        isOpen={isAdjustOpen}
        onClose={() => setIsAdjustOpen(false)}
        defaultBookId={bookIdNum}
      />
    </div>
  );
};
