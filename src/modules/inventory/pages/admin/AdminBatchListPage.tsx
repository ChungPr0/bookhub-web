import React, { useState } from 'react';
import { useBatchesQuery } from '../../hooks/useInventoryQueries';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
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

export const AdminBatchListPage: React.FC = () => {
  const [bookIdText, setBookIdText] = useState('');
  const [onlyRemaining, setOnlyRemaining] = useState(true);
  const [page, setPage] = useState(0);

  const bookIdNum = bookIdText.trim() ? Number(bookIdText.trim()) : undefined;

  const { data, isLoading } = useBatchesQuery({
    bookId: bookIdNum && !Number.isNaN(bookIdNum) ? bookIdNum : undefined,
    onlyRemaining,
    page,
    size: 15,
  });

  const batches = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý lô tồn kho"
        description="Theo dõi các lô nhập sách, giá vốn từng lô và số lượng tồn còn lại theo thứ tự Nhập trước - Xuất trước"
      />

      <FilterBar>
        <div className="w-48">
          <Input
            placeholder="Lọc theo ID sách..."
            type="number"
            value={bookIdText}
            onChange={(e) => {
              setBookIdText(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Checkbox
          checked={onlyRemaining}
          onChange={(e) => {
            setOnlyRemaining(e.target.checked);
            setPage(0);
          }}
          label="Chỉ hiện lô còn tồn kho (> 0)"
        />
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={batches.length === 0}
        skeletonColumns={6}
        skeletonRows={7}
        emptyTitle="Không tìm thấy lô hàng nào"
        emptyDescription="Chưa có lô hàng nào phù hợp với bộ lọc."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Mã lô</TableHead>
              <TableHead>Sách</TableHead>
              <TableHead>Phiếu nhập / NCC</TableHead>
              <TableHead>Ngày nhập</TableHead>
              <TableHead className="text-right">Giá vốn / cuốn</TableHead>
              <TableHead className="text-right">Nhập / Còn lại</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {batches.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono font-bold text-slate-900">{b.batchCode}</TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-900 line-clamp-1">{b.book.title}</p>
                  <p className="text-3xs text-slate-400 font-mono">ID: {b.book.id}</p>
                </TableCell>
                <TableCell>
                  <p className="font-mono text-2xs font-semibold text-slate-700">
                    {b.receiptCode || 'Điều chỉnh'}
                  </p>
                  <p className="text-2xs text-slate-400">{b.supplier?.name || '—'}</p>
                </TableCell>
                <TableCell>{b.importDate}</TableCell>
                <TableCell className="text-right font-bold text-slate-800">
                  {formatVND(b.importPrice)}
                </TableCell>
                <TableCell className="text-right">
                  <span className="text-slate-400">{b.quantityImported} / </span>
                  <Badge variant={b.quantityRemaining > 0 ? 'success' : 'outline'} size="sm">
                    {b.quantityRemaining}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
};
