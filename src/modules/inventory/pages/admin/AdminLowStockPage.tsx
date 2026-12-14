import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, PackagePlus } from 'lucide-react';
import { useLowStockBooksQuery } from '../../hooks/useInventoryQueries';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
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

export const AdminLowStockPage: React.FC = () => {
  const [stockStatus, setStockStatus] = useState<'LOW_STOCK' | 'OUT_OF_STOCK' | undefined>();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useLowStockBooksQuery({
    stockStatus,
    page,
    size: 15,
  });

  const items = data?.items || [];
  const summary = data?.summary;
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cảnh báo tồn kho thấp"
        description="Danh sách các đầu sách sắp hết hoặc đã hết hàng cần ưu tiên nhập kho"
        actions={
          <Link to="/admin/inventory/receipts">
            <Button leftIcon={<PackagePlus className="w-4 h-4" />}>
              Nhập kho
            </Button>
          </Link>
        }
      />

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label="Sắp hết hàng"
            value={summary.lowStockCount}
            subtext="Dưới ngưỡng tồn kho tối thiểu"
            icon={<AlertTriangle className="w-5 h-5" />}
            tone="amber"
          />
          <StatCard
            label="Đã hết hàng"
            value={summary.outOfStockCount}
            subtext="Cần nhập bổ sung ngay"
            icon={<AlertTriangle className="w-5 h-5" />}
            tone="rose"
          />
        </div>
      )}

      {/* Filter */}
      <FilterBar>
        <span className="text-xs font-semibold text-slate-600">Trạng thái tồn kho:</span>
        <div className="w-56">
          <Select
            value={stockStatus || ''}
            onChange={(e) => {
              setStockStatus((e.target.value as 'LOW_STOCK' | 'OUT_OF_STOCK') || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả cảnh báo', value: '' },
              { label: 'Sắp hết hàng', value: 'LOW_STOCK' },
              { label: 'Hết hàng', value: 'OUT_OF_STOCK' },
            ]}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={items.length === 0}
        skeletonColumns={6}
        skeletonRows={7}
        emptyTitle="Kho hàng đang ổn định"
        emptyDescription="Không có đầu sách nào dưới ngưỡng cảnh báo tồn kho."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Tác phẩm</TableHead>
              <TableHead className="text-right">Tồn / Ngưỡng</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead className="text-right">Bán 30 ngày</TableHead>
              <TableHead className="text-right">Ước tính còn</TableHead>
              <TableHead>NCC nhập gần nhất</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {items.map((item) => (
              <TableRow key={item.book.id}>
                <TableCell>
                  <p className="font-semibold text-slate-900">{item.book.title}</p>
                  <p className="text-3xs font-mono text-slate-400">
                    ID: {item.book.id} {item.book.isbn ? `• ISBN: ${item.book.isbn}` : ''}
                  </p>
                </TableCell>
                <TableCell className="text-right font-bold">
                  <span className="text-rose-600">{item.stockQuantity}</span>
                  <span className="text-slate-400"> / {item.lowStockThreshold}</span>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="stock" status={item.stockStatus} />
                </TableCell>
                <TableCell className="text-right font-semibold">{item.soldLast30Days}</TableCell>
                <TableCell className="text-right">
                  {item.estimatedDaysOfStock > 0 ? `${item.estimatedDaysOfStock} ngày` : '0 ngày'}
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-700">
                    {item.lastSupplier?.name || '—'}
                  </p>
                  {item.lastImportDate && (
                    <p className="text-3xs text-slate-400">Nhập lần cuối: {item.lastImportDate}</p>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
};
