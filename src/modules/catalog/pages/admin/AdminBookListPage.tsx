import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit3, Power, Trash2 } from 'lucide-react';
import {
  useAdminBookListQuery,
  useAdminCategoryTreeQuery,
  useUpdateBookStatusMutation,
  useDeleteBookMutation,
} from '../../hooks/useAdminCatalogQueries';
import {
  AdminBookListItemDto,
  AdminCategoryTreeDto,
  BookStatus,
} from '../../types/adminCatalog.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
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
import { formatVND } from '@/core/utils/currency';
import { formatVNDate } from '@/core/utils/dateTime';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

function flattenCategoryOptions(
  nodes: AdminCategoryTreeDto[],
  level = 0
): Array<{ value: string; label: string }> {
  const result: Array<{ value: string; label: string }> = [];
  for (const n of nodes) {
    result.push({ value: String(n.id), label: `${'— '.repeat(level)}${n.name}` });
    if (n.children && n.children.length > 0) {
      result.push(...flattenCategoryOptions(n.children, level + 1));
    }
  }
  return result;
}

export const AdminBookListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<BookStatus | undefined>();
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [page, setPage] = useState(0);
  const [deletingBook, setDeletingBook] = useState<AdminBookListItemDto | null>(null);

  const { data: categoryTree = [] } = useAdminCategoryTreeQuery();
  const categoryOptions = useMemo(() => flattenCategoryOptions(categoryTree), [categoryTree]);

  const { data, isLoading } = useAdminBookListQuery({
    keyword: keyword.trim() || undefined,
    status,
    categoryId,
    page,
    size: 15,
  });

  const updateStatusMutation = useUpdateBookStatusMutation();
  const deleteBookMutation = useDeleteBookMutation();

  const books = data?.items || [];
  const pageMetadata = data?.page;

  const handleToggleStatus = (book: AdminBookListItemDto) => {
    const nextStatus: BookStatus = book.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    updateStatusMutation.mutate({ id: book.id, status: nextStatus });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sách"
        description="Tra cứu, cập nhật thông tin và trạng thái kinh doanh sách"
        actions={
          canEdit ? (
            <Link to="/admin/books/new">
              <Button leftIcon={<Plus className="w-4 h-4" />}>Thêm sách</Button>
            </Link>
          ) : undefined
        }
      />

      {/* Filter bar */}
      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Tìm theo tên sách, ISBN, tác giả..."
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
            value={categoryId ? String(categoryId) : ''}
            onChange={(e) => {
              setCategoryId(e.target.value ? Number(e.target.value) : undefined);
              setPage(0);
            }}
            options={[{ label: 'Tất cả danh mục', value: '' }, ...categoryOptions]}
          />
        </div>

        <div className="w-full sm:w-44">
          <Select
            value={status || ''}
            onChange={(e) => {
              setStatus((e.target.value as BookStatus) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả trạng thái', value: '' },
              { label: 'Đang bán', value: 'ACTIVE' },
              { label: 'Tạm ngưng', value: 'INACTIVE' },
            ]}
          />
        </div>
      </FilterBar>

      {/* Table */}
      <DataTableContainer
        isLoading={isLoading}
        isEmpty={books.length === 0}
        skeletonColumns={canEdit ? 8 : 7}
        skeletonRows={8}
        emptyTitle="Không tìm thấy sách nào"
        emptyDescription="Chưa có sách nào phù hợp với điều kiện lọc hiện tại."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Tác phẩm</TableHead>
              <TableHead>ISBN</TableHead>
              <TableHead>Danh mục / NXB</TableHead>
              <TableHead className="text-right">Giá bán</TableHead>
              <TableHead className="text-right">Tồn kho</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead>Ngày tạo</TableHead>
              {canEdit && <TableHead className="text-right">Thao tác</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {books.map((b) => (
              <TableRow key={b.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img
                      src={b.thumbnailUrl || FALLBACK_IMAGE}
                      alt={b.title}
                      className="w-9 h-12 object-cover rounded-md bg-slate-100 border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 line-clamp-1">{b.title}</p>
                      <p className="text-2xs text-slate-400 line-clamp-1">
                        {b.authors.map((a) => a.name).join(', ') || 'Chưa rõ tác giả'}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-2xs text-slate-600">
                  {b.isbn || '—'}
                </TableCell>
                <TableCell>
                  <p className="font-medium text-slate-700">{b.category?.name || '—'}</p>
                  <p className="text-2xs text-slate-400">{b.publisher?.name || '—'}</p>
                </TableCell>
                <TableCell className="text-right">
                  <p className="font-semibold text-blue-600">{formatVND(b.salePrice)}</p>
                  {b.originalPrice > b.salePrice && (
                    <p className="text-3xs text-slate-400 line-through">
                      {formatVND(b.originalPrice)}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Badge
                    variant={
                      b.stockStatus === 'OUT_OF_STOCK'
                        ? 'destructive'
                        : b.stockStatus === 'LOW_STOCK'
                          ? 'warning'
                          : 'default'
                    }
                    size="sm"
                  >
                    {b.stockQuantity.toLocaleString('vi-VN')}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="book" status={b.status} />
                </TableCell>
                <TableCell className="text-slate-600">{formatVNDate(b.createdAt)}</TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/admin/books/${b.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Chỉnh sửa sách"
                          aria-label="Sửa sách"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:text-amber-600 hover:bg-amber-50"
                        onClick={() => handleToggleStatus(b)}
                        isLoading={updateStatusMutation.isPending}
                        title={b.status === 'ACTIVE' ? 'Tạm ngưng bán' : 'Mở bán lại'}
                        aria-label="Đổi trạng thái"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeletingBook(b)}
                        title="Xóa sách"
                        aria-label="Xóa sách"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onConfirm={() => {
          if (deletingBook) {
            deleteBookMutation.mutate(deletingBook.id, {
              onSuccess: () => setDeletingBook(null),
            });
          }
        }}
        title="Xóa sách"
        description={`Bạn có chắc muốn xóa "${deletingBook?.title}"? Sách đã phát sinh đơn hàng hoặc phiếu nhập kho không thể xóa (hãy chuyển sang Tạm ngưng).`}
        variant="destructive"
        confirmLabel="Xóa sách"
        isLoading={deleteBookMutation.isPending}
      />
    </div>
  );
};
