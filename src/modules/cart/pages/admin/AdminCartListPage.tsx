import React, { useState } from 'react';
import { Search, Eye } from 'lucide-react';
import {
  useAdminCartsQuery,
  useAdminCartDetailQuery,
} from '@/modules/order/hooks/useAdminOrderQueries';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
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

export const AdminCartListPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [hasItems, setHasItems] = useState(true);
  const [page, setPage] = useState(0);
  const [detailCartId, setDetailCartId] = useState<number | null>(null);

  const { data, isLoading } = useAdminCartsQuery({
    keyword: keyword.trim() || undefined,
    hasItems,
    page,
    size: 15,
  });
  const { data: cartDetail, isLoading: isLoadingDetail } = useAdminCartDetailQuery(detailCartId);

  const carts = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Giỏ hàng khách"
        description="Giám sát giỏ hàng đang hoạt động của khách hàng để hỗ trợ chăm sóc và nhắc thanh toán"
      />

      <FilterBar>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Tìm theo tên hoặc SĐT khách hàng..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <Checkbox
          checked={hasItems}
          onChange={(e) => {
            setHasItems(e.target.checked);
            setPage(0);
          }}
          label="Chỉ hiện giỏ có sản phẩm"
        />
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={carts.length === 0}
        skeletonColumns={6}
        skeletonRows={7}
        emptyTitle="Không tìm thấy giỏ hàng nào"
        emptyDescription="Chưa có giỏ hàng phù hợp với bộ lọc."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>ID Giỏ</TableHead>
              <TableHead>Khách hàng</TableHead>
              <TableHead className="text-right">Đầu sách / SL</TableHead>
              <TableHead className="text-right">Tạm tính</TableHead>
              <TableHead>Cập nhật lúc</TableHead>
              <TableHead className="text-right">Chi tiết</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {carts.map((c) => (
              <TableRow key={c.cartId}>
                <TableCell className="font-mono font-semibold text-slate-900">
                  #{c.cartId}
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-900">{c.customerName}</p>
                  <p className="text-2xs font-mono text-slate-400">{c.customerPhone}</p>
                </TableCell>
                <TableCell className="text-right font-medium text-slate-700">
                  {c.itemCount} đầu sách ({c.totalQuantity} cuốn)
                </TableCell>
                <TableCell className="text-right font-semibold text-blue-600">
                  {formatVND(c.subtotal)}
                </TableCell>
                <TableCell className="text-slate-600">{formatVNDateTime(c.updatedAt)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDetailCartId(c.cartId)}
                    aria-label="Xem giỏ hàng"
                    title="Xem chi tiết"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      <Modal
        isOpen={detailCartId !== null}
        onClose={() => setDetailCartId(null)}
        title={`Chi tiết giỏ hàng #${detailCartId}`}
      >
        {isLoadingDetail || !cartDetail ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {cartDetail.items.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Giỏ hàng trống.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {cartDetail.items.map((item) => (
                  <div key={item.bookId} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 line-clamp-1">{item.title}</p>
                      <p className="text-2xs text-slate-500 tabular-nums">
                        SL: {item.quantity} x {formatVND(item.salePrice)}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatVND(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-blue-600 pt-2 border-t border-slate-100 tabular-nums">
              <span>Tổng tạm tính:</span>
              <span>{formatVND(cartDetail.summary.subtotal)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
