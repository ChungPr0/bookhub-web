import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Edit3, Coins, ShoppingBag } from 'lucide-react';
import {
  useAdminCustomerDetailQuery,
  useAdminCustomerOrdersQuery,
  useAdminCustomerPointsHistoryQuery,
  useAdminUpdateCustomerMutation,
  useAdminAdjustCustomerPointsMutation,
} from '../../hooks/useAdminUserQueries';
import { Gender } from '../../types/adminUser.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Tabs } from '@/components/ui/Tabs';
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

const GENDER_LABELS: Record<string, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

const POINT_TYPE_LABELS: Record<string, string> = {
  EARN: 'Tích điểm',
  REDEEM: 'Dùng điểm',
  REFUND: 'Hoàn điểm',
  REVOKE: 'Thu hồi',
  ADJUST: 'Điều chỉnh',
};

export const AdminCustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const customerId = Number(id || 0);
  const user = useAuthStore((s) => s.user);
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [tab, setTab] = useState<'orders' | 'points'>('orders');
  const [ordersPage, setOrdersPage] = useState(0);
  const [pointsPage, setPointsPage] = useState(0);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [birthday, setBirthday] = useState('');

  const [isPointsOpen, setIsPointsOpen] = useState(false);
  const [pointsDelta, setPointsDelta] = useState('100');
  const [pointsReason, setPointsReason] = useState('');

  const { data: customer, isLoading, isError } = useAdminCustomerDetailQuery(customerId);
  const { data: ordersData } = useAdminCustomerOrdersQuery(customerId, {
    page: ordersPage,
    size: 10,
  });
  const { data: pointsData } = useAdminCustomerPointsHistoryQuery(customerId, pointsPage);

  const updateMutation = useAdminUpdateCustomerMutation(customerId);
  const adjustPointsMutation = useAdminAdjustCustomerPointsMutation(customerId);

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-14 w-72 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  }

  if (isError || !customer) {
    return <EmptyState title="Không tìm thấy khách hàng" description="Tài khoản không tồn tại." />;
  }

  const openEditModal = () => {
    setFullName(customer.fullName || '');
    setEmail(customer.email || '');
    setGender(customer.gender || '');
    setBirthday(customer.birthday || '');
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={customer.fullName}
        description={`${customer.phone} • ${customer.rewardPoints.toLocaleString('vi-VN')} điểm`}
        breadcrumb={
          <Breadcrumb
            homeTo="/admin/dashboard"
            homeLabel="Quản trị"
            items={[
              { label: 'Khách hàng', to: '/admin/customers' },
              { label: customer.fullName },
            ]}
          />
        }
        actions={
          canManage ? (
            <>
              <Button
                variant="outline"
                onClick={openEditModal}
                leftIcon={<Edit3 className="w-4 h-4" />}
              >
                Sửa hồ sơ
              </Button>
              <Button
                onClick={() => {
                  setPointsDelta('100');
                  setPointsReason('');
                  setIsPointsOpen(true);
                }}
                leftIcon={<Coins className="w-4 h-4" />}
              >
                Chỉnh điểm
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Profile & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <Card className="p-4 space-y-2">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">Thông tin</p>
          <p>
            SĐT: <strong className="font-mono">{customer.phone}</strong>
          </p>
          <p>
            Email: <strong>{customer.email || '—'}</strong>
          </p>
          <p>
            Giới tính: <strong>{customer.gender ? GENDER_LABELS[customer.gender] || customer.gender : '—'}</strong>
          </p>
          <p>
            Ngày sinh: <strong>{customer.birthday || '—'}</strong>
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <span>Hạng:</span>
            <StatusBadge domain="tier" status={customer.tier} dot={false} />
            <StatusBadge domain="account" status={customer.status} />
          </div>
        </Card>

        <Card className="p-4 space-y-2 tabular-nums">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">Mua sắm</p>
          <div className="flex justify-between">
            <span className="text-slate-500">Tổng chi tiêu:</span>
            <strong className="text-blue-600">{formatVND(customer.totalSpent)}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tổng đơn:</span>
            <strong className="text-slate-900">
              {customer.orderStats?.totalOrders ?? customer.orderCount}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Hoàn thành:</span>
            <strong className="text-emerald-600">
              {customer.orderStats?.completedOrders ?? 0}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Đã hủy:</span>
            <strong className="text-rose-600">
              {customer.orderStats?.cancelledOrders ?? 0}
            </strong>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <p className="font-bold text-slate-900 border-b border-slate-100 pb-2">
            Sổ địa chỉ ({customer.addresses?.length || 0})
          </p>
          {customer.addresses && customer.addresses.length > 0 ? (
            <ul className="space-y-2 max-h-32 overflow-y-auto">
              {customer.addresses.map((addr) => (
                <li key={addr.id} className="text-2xs text-slate-600 border-b border-slate-50 pb-1">
                  <span className="font-semibold text-slate-800">{addr.receiverName}</span> (
                  {addr.receiverPhone})
                  <p>
                    {addr.detailAddress}, {addr.ward}, {addr.district}, {addr.province}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">Chưa có địa chỉ.</p>
          )}
        </Card>
      </div>

      {/* Tabs */}
      <Tabs<'orders' | 'points'>
        tabs={[
          { key: 'orders', label: 'Đơn hàng', icon: <ShoppingBag className="w-4 h-4" /> },
          { key: 'points', label: 'Điểm thưởng', icon: <Coins className="w-4 h-4" /> },
        ]}
        activeKey={tab}
        onChange={setTab}
      />

      {tab === 'orders' && (
        <DataTableContainer
          isEmpty={!ordersData || ordersData.items.length === 0}
          emptyTitle="Chưa có đơn hàng"
          page={ordersData?.page}
          onPageChange={(p) => setOrdersPage(p)}
        >
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Ngày đặt</TableHead>
                <TableHead className="text-center">Trạng thái</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
              </tr>
            </TableHeader>
            <TableBody className="tabular-nums text-xs">
              {ordersData?.items.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-mono font-semibold text-blue-600">
                    <Link to={`/admin/orders/${o.id}`} className="hover:underline">
                      #{o.orderCode}
                    </Link>
                  </TableCell>
                  <TableCell>{formatVNDateTime(o.createdAt)}</TableCell>
                  <TableCell className="text-center">
                    <StatusBadge domain="order" status={o.status} />
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatVND(o.finalAmount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTableContainer>
      )}

      {tab === 'points' && (
        <DataTableContainer
          isEmpty={!pointsData || pointsData.items.length === 0}
          emptyTitle="Chưa có giao dịch điểm"
          page={pointsData?.page}
          onPageChange={(p) => setPointsPage(p)}
        >
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Thời gian</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead className="text-right">Biến động</TableHead>
                <TableHead>Mô tả</TableHead>
              </tr>
            </TableHeader>
            <TableBody className="tabular-nums text-xs">
              {pointsData?.items.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>{formatVNDateTime(tx.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {POINT_TYPE_LABELS[tx.type] || tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold">
                    <span className={tx.points >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {tx.points > 0 ? `+${tx.points}` : tx.points}
                    </span>
                  </TableCell>
                  <TableCell>{tx.description || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTableContainer>
      )}

      {/* Edit Profile Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Sửa hồ sơ khách hàng">
        <div className="space-y-4">
          <Input
            label="Họ và tên"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Giới tính"
              value={gender}
              onChange={(e) => setGender((e.target.value as Gender) || '')}
              options={[
                { label: 'Chưa chọn', value: '' },
                { label: 'Nam', value: 'MALE' },
                { label: 'Nữ', value: 'FEMALE' },
                { label: 'Khác', value: 'OTHER' },
              ]}
            />
            <Input
              label="Ngày sinh"
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Hủy
            </Button>
            <Button
              isLoading={updateMutation.isPending}
              onClick={() =>
                updateMutation.mutate(
                  {
                    fullName: fullName.trim(),
                    email: email.trim() || undefined,
                    gender: gender || undefined,
                    birthday: birthday || undefined,
                  },
                  { onSuccess: () => setIsEditOpen(false) }
                )
              }
            >
              Lưu thay đổi
            </Button>
          </div>
        </div>
      </Modal>

      {/* Adjust Points Modal */}
      <Modal
        isOpen={isPointsOpen}
        onClose={() => setIsPointsOpen(false)}
        title="Điều chỉnh điểm thưởng"
        description="Số dương để cộng điểm, số âm để trừ điểm."
      >
        <div className="space-y-4">
          <Input
            label="Số điểm"
            type="number"
            required
            placeholder="VD: 500 hoặc -200"
            value={pointsDelta}
            onChange={(e) => setPointsDelta(e.target.value)}
          />
          <Textarea
            label="Lý do điều chỉnh"
            required
            rows={3}
            placeholder="Tối thiểu 5 ký tự..."
            value={pointsReason}
            onChange={(e) => setPointsReason(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsPointsOpen(false)}>
              Hủy
            </Button>
            <Button
              disabled={!Number(pointsDelta) || pointsReason.trim().length < 5}
              isLoading={adjustPointsMutation.isPending}
              onClick={() =>
                adjustPointsMutation.mutate(
                  { points: Number(pointsDelta), reason: pointsReason.trim() },
                  { onSuccess: () => setIsPointsOpen(false) }
                )
              }
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
