import React, { useState } from 'react';
import { Plus, Search, Eye, Trash2, AlertTriangle } from 'lucide-react';
import {
  useStockReceiptsQuery,
  useStockReceiptDetailQuery,
  useCreateStockReceiptMutation,
  useSuppliersQuery,
} from '../../hooks/useInventoryQueries';
import { useAdminBookListQuery } from '@/modules/catalog/hooks/useAdminCatalogQueries';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Skeleton } from '@/components/ui/Skeleton';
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

interface DraftLine {
  bookId: string;
  quantity: string;
  importPrice: string;
}

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export const AdminStockReceiptListPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create form state
  const [supplierId, setSupplierId] = useState('');
  const [importDate, setImportDate] = useState(TODAY_ISO);
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([{ bookId: '', quantity: '10', importPrice: '50000' }]);
  const [formError, setFormError] = useState('');
  const [lastWarnings, setLastWarnings] = useState<string[]>([]);

  const { data, isLoading } = useStockReceiptsQuery({
    keyword: keyword.trim() || undefined,
    page,
    size: 15,
  });
  const { data: receiptDetail, isLoading: isLoadingDetail } = useStockReceiptDetailQuery(detailId);
  const { data: suppliersPage } = useSuppliersQuery({ page: 0, size: 100 });
  const { data: booksPage } = useAdminBookListQuery({ page: 0, size: 100 });

  const createMutation = useCreateStockReceiptMutation();

  const receipts = data?.items || [];
  const pageMetadata = data?.page;
  const suppliers = suppliersPage?.items || [];
  const books = booksPage?.items || [];

  const updateLine = (idx: number, field: keyof DraftLine, value: string) => {
    setLines((prev) => prev.map((line, i) => (i === idx ? { ...line, [field]: value } : line)));
  };

  const addLine = () => {
    setLines((prev) => [...prev, { bookId: '', quantity: '10', importPrice: '50000' }]);
  };

  const removeLine = (idx: number) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId) {
      setFormError('Vui lòng chọn nhà cung cấp.');
      return;
    }
    const parsedItems = lines.map((l) => ({
      bookId: Number(l.bookId),
      quantity: Number(l.quantity),
      importPrice: Number(l.importPrice),
    }));
    if (parsedItems.some((i) => !i.bookId || i.quantity < 1 || i.importPrice < 1)) {
      setFormError('Vui lòng chọn sách và nhập số lượng, đơn giá nhập > 0 cho tất cả các dòng.');
      return;
    }

    setFormError('');
    createMutation.mutate(
      {
        supplierId: Number(supplierId),
        importDate,
        note: note.trim() || undefined,
        items: parsedItems,
      },
      {
        onSuccess: (res) => {
          const warnings = (res.warnings || []).map((w) =>
            typeof w === 'string' ? w : w.message
          );
          setLastWarnings(warnings);
          setIsCreateOpen(false);
          setNote('');
          setLines([{ bookId: '', quantity: '10', importPrice: '50000' }]);
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phiếu nhập kho"
        description="Lập phiếu nhập hàng theo lô từ nhà cung cấp, tự động sinh mã lô và ghi thẻ kho"
        actions={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setFormError('');
              setIsCreateOpen(true);
            }}
          >
            Tạo phiếu nhập
          </Button>
        }
      />

      {lastWarnings.length > 0 && (
        <Alert
          variant="warning"
          icon={<AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />}
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold">Cảnh báo từ phiếu nhập vừa lập:</span>
              <button
                type="button"
                onClick={() => setLastWarnings([])}
                className="text-2xs underline cursor-pointer"
              >
                Đóng
              </button>
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              {lastWarnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        </Alert>
      )}

      <FilterBar>
        <div className="w-full max-w-sm">
          <Input
            placeholder="Tìm theo mã phiếu PN-..., ghi chú..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={receipts.length === 0}
        skeletonColumns={7}
        skeletonRows={7}
        emptyTitle="Chưa có phiếu nhập kho nào"
        emptyDescription="Bấm 'Tạo phiếu nhập' để nhập sách vào kho."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Mã phiếu</TableHead>
              <TableHead>Nhà cung cấp</TableHead>
              <TableHead>Ngày nhập</TableHead>
              <TableHead className="text-right">Tổng SL</TableHead>
              <TableHead className="text-right">Tổng tiền nhập</TableHead>
              <TableHead>Người lập</TableHead>
              <TableHead className="text-right">Chi tiết</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {receipts.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono font-bold text-slate-900">
                  {r.receiptCode}
                </TableCell>
                <TableCell className="font-semibold text-slate-800">{r.supplier.name}</TableCell>
                <TableCell>{r.importDate}</TableCell>
                <TableCell className="text-right font-bold">{r.totalQuantity}</TableCell>
                <TableCell className="text-right font-bold text-blue-600">
                  {formatVND(r.totalCost)}
                </TableCell>
                <TableCell>{r.createdBy?.fullName || '—'}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDetailId(r.id)}
                    title="Xem chi tiết phiếu nhập"
                    aria-label="Xem chi tiết phiếu nhập"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      {/* Create Receipt Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Tạo phiếu nhập kho"
        description="Hệ thống tự động sinh mã lô cho từng đầu sách và cập nhật tồn kho."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Nhà cung cấp"
              required
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              options={[
                { label: '-- Chọn nhà cung cấp --', value: '' },
                ...suppliers.map((s) => ({ label: s.name, value: String(s.id) })),
              ]}
            />
            <Input
              label="Ngày nhập kho"
              type="date"
              required
              value={importDate}
              onChange={(e) => setImportDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Danh sách đầu sách nhập *</label>
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                + Thêm dòng
              </Button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {lines.map((line, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-end bg-slate-50 p-2.5 rounded-xl border border-slate-200"
                >
                  <div className="col-span-6">
                    <Select
                      label="Sách"
                      value={line.bookId}
                      onChange={(e) => updateLine(idx, 'bookId', e.target.value)}
                      options={[
                        { label: '-- Chọn sách --', value: '' },
                        ...books.map((b) => ({ label: b.title, value: String(b.id) })),
                      ]}
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      label="SL"
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      label="Giá nhập"
                      type="number"
                      min={1}
                      value={line.importPrice}
                      onChange={(e) => updateLine(idx, 'importPrice', e.target.value)}
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={lines.length <= 1}
                      onClick={() => removeLine(idx)}
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      aria-label="Xóa dòng"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Textarea
            label="Ghi chú (tùy chọn)"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Xác nhận nhập
            </Button>
          </div>
        </form>
      </Modal>

      {/* Receipt Detail Modal (STK-03) */}
      <Modal
        isOpen={detailId !== null}
        onClose={() => setDetailId(null)}
        title={receiptDetail ? `Phiếu nhập ${receiptDetail.receiptCode}` : 'Chi tiết phiếu nhập'}
      >
        {isLoadingDetail || !receiptDetail ? (
          <div className="space-y-3 py-2">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400">Nhà cung cấp:</span>
                <p className="font-bold text-slate-900">{receiptDetail.supplier.name}</p>
              </div>
              <div>
                <span className="text-slate-400">Ngày nhập:</span>
                <p className="font-bold text-slate-900">{receiptDetail.importDate}</p>
              </div>
              <div>
                <span className="text-slate-400">Người lập:</span>
                <p className="font-semibold text-slate-800">
                  {receiptDetail.createdBy?.fullName || '—'}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Thời gian tạo:</span>
                <p className="text-slate-700">{formatVNDateTime(receiptDetail.createdAt)}</p>
              </div>
            </div>

            {receiptDetail.note && (
              <p className="text-slate-600 italic">Ghi chú: {receiptDetail.note}</p>
            )}

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {receiptDetail.items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">{item.book.title}</p>
                    <p className="text-3xs font-mono text-slate-400">Lô: {item.batchCode}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-slate-800">
                      {item.quantity} x {formatVND(item.importPrice)}
                    </p>
                    <p className="text-2xs font-bold text-blue-600">{formatVND(item.lineTotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between font-black text-sm text-blue-600 pt-2 border-t border-slate-100">
              <span>Tổng cộng ({receiptDetail.totalQuantity} cuốn):</span>
              <span>{formatVND(receiptDetail.totalCost)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
