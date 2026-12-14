import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Lock, Unlock } from 'lucide-react';
import {
  useAdminCustomersQuery,
  useAdminUpdateCustomerStatusMutation,
} from '../../hooks/useAdminUserQueries';
import {
  AccountStatus,
  AdminCustomerSummaryDto,
  CustomerTier,
} from '../../types/adminUser.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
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

export const AdminCustomerListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [tier, setTier] = useState<CustomerTier | undefined>();
  const [status, setStatus] = useState<AccountStatus | undefined>();
  const [page, setPage] = useState(0);

  const [lockTarget, setLockTarget] = useState<AdminCustomerSummaryDto | null>(null);
  const [lockReason, setLockReason] = useState('');

  const { data, isLoading } = useAdminCustomersQuery({
    keyword: keyword.trim() || undefined,
    tier,
    status,
    page,
    size: 15,
  });

  const statusMutation = useAdminUpdateCustomerStatusMutation();

  const customers = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Khách hàng"
        description="Tra cứu hồ sơ, hạng thành viên và trạng thái tài khoản."
      />

      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Tìm tên, SĐT, email..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={tier || ''}
            onChange={(e) => {
              setTier((e.target.value as CustomerTier) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả hạng', value: '' },
              { label: 'Hạng Đồng', value: 'BRONZE' },
              { label: 'Hạng Bạc', value: 'SILVER' },
              { label: 'Hạng Vàng', value: 'GOLD' },
            ]}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={status || ''}
            onChange={(e) => {
              setStatus((e.target.value as AccountStatus) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả trạng thái', value: '' },
              { label: 'Hoạt động', value: 'ACTIVE' },
              { label: 'Đã khóa', value: 'LOCKED' },
            ]}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={customers.length === 0}
        skeletonColumns={8}
        skeletonRows={8}
        emptyTitle="Chưa có khách hàng"
        emptyDescription="Thử thay đổi từ khóa hoặc bộ lọc."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Khách hàng</TableHead>
              <TableHead className="text-center">Hạng</TableHead>
              <TableHead className="text-right">Điểm</TableHead>
              <TableHead className="text-right">Chi tiêu</TableHead>
              <TableHead className="text-right">Số đơn</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <Link
                    to={`/admin/customers/${c.id}`}
                    className="font-semibold text-slate-900 hover:text-blue-600"
                  >
                    {c.fullName}
                  </Link>
                  <p className="text-2xs font-mono text-slate-400">
                    {c.phone} {c.email ? `• ${c.email}` : ''}
                  </p>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="tier" status={c.tier} dot={false} />
                </TableCell>
                <TableCell className="text-right font-semibold text-slate-800">
                  {c.rewardPoints.toLocaleString('vi-VN')}
                </TableCell>
                <TableCell className="text-right font-semibold text-blue-600">
                  {formatVND(c.totalSpent)}
                </TableCell>
                <TableCell className="text-right font-medium">{c.orderCount}</TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="account" status={c.status} />
                </TableCell>
                <TableCell>{formatVNDate(c.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link to={`/admin/customers/${c.id}`}>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Xem chi tiết"
                        title="Chi tiết"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                    {canManage &&
                      (c.status === 'ACTIVE' ? (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            setLockReason('');
                            setLockTarget(c);
                          }}
                          title="Khóa"
                          aria-label="Khóa tài khoản"
                        >
                          <Lock className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-500 hover:text-emerald-600 hover:bg-emerald-50"
                          onClick={() =>
                            statusMutation.mutate({
                              id: c.id,
                              payload: { status: 'ACTIVE' },
                            })
                          }
                          title="Mở khóa"
                          aria-label="Mở khóa tài khoản"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                        </Button>
                      ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      <Modal
        isOpen={Boolean(lockTarget)}
        onClose={() => setLockTarget(null)}
        title={`Khóa tài khoản: ${lockTarget?.fullName || ''}`}
        description="Toàn bộ phiên đăng nhập của khách hàng sẽ bị thu hồi."
      >
        <div className="space-y-4">
          <Textarea
            label="Lý do khóa"
            required
            rows={3}
            value={lockReason}
            onChange={(e) => setLockReason(e.target.value)}
            placeholder="Nhập lý do khóa tài khoản..."
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button variant="outline" onClick={() => setLockTarget(null)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              disabled={!lockReason.trim()}
              isLoading={statusMutation.isPending}
              onClick={() => {
                if (!lockTarget) return;
                statusMutation.mutate(
                  { id: lockTarget.id, payload: { status: 'LOCKED', reason: lockReason.trim() } },
                  { onSuccess: () => setLockTarget(null) }
                );
              }}
            >
              Khóa tài khoản
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
