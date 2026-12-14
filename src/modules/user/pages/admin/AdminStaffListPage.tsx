import React, { useState } from 'react';
import { Plus, Search, Edit3, KeyRound, Lock, Unlock, Copy } from 'lucide-react';
import { toast } from 'sonner';
import {
  useAdminStaffsQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useUpdateStaffRoleMutation,
  useUpdateStaffStatusMutation,
  useResetStaffPasswordMutation,
} from '../../hooks/useAdminUserQueries';
import { AccountStatus, AdminStaffDto, StaffRole } from '../../types/adminUser.types';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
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
import { formatVNDateTime } from '@/core/utils/dateTime';

export const AdminStaffListPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<StaffRole | undefined>();
  const [statusFilter, setStatusFilter] = useState<AccountStatus | undefined>();
  const [page, setPage] = useState(0);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('STAFF');

  const [editingStaff, setEditingStaff] = useState<AdminStaffDto | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const [lockTarget, setLockTarget] = useState<AdminStaffDto | null>(null);
  const [lockReason, setLockReason] = useState('');

  const [tempCreds, setTempCreds] = useState<{ phone: string; temporaryPassword: string } | null>(
    null
  );

  const { data, isLoading } = useAdminStaffsQuery({
    keyword: keyword.trim() || undefined,
    role: roleFilter,
    status: statusFilter,
    page,
    size: 15,
  });

  const createMutation = useCreateStaffMutation();
  const updateMutation = useUpdateStaffMutation();
  const roleMutation = useUpdateStaffRoleMutation();
  const statusMutation = useUpdateStaffStatusMutation();
  const resetPwMutation = useResetStaffPasswordMutation();

  const staffs = data?.items || [];
  const pageMetadata = data?.page;

  const copyPassword = (pw: string) => {
    navigator.clipboard?.writeText(pw);
    toast.success('Đã sao chép mật khẩu tạm');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nhân viên"
        description="Quản lý tài khoản nội bộ, vai trò và cấp mật khẩu tạm."
        actions={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setNewPhone('');
              setNewFullName('');
              setNewEmail('');
              setNewRole('STAFF');
              setIsCreateOpen(true);
            }}
          >
            Thêm nhân viên
          </Button>
        }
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
            value={roleFilter || ''}
            onChange={(e) => {
              setRoleFilter((e.target.value as StaffRole) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả vai trò', value: '' },
              { label: 'Quản trị (ADMIN)', value: 'ADMIN' },
              { label: 'Quản lý (MANAGER)', value: 'MANAGER' },
              { label: 'Nhân viên (STAFF)', value: 'STAFF' },
            ]}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={statusFilter || ''}
            onChange={(e) => {
              setStatusFilter((e.target.value as AccountStatus) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả trạng thái', value: '' },
              { label: 'Hoạt động', value: 'ACTIVE' },
              { label: 'Chờ kích hoạt', value: 'UNVERIFIED' },
              { label: 'Đã khóa', value: 'LOCKED' },
            ]}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={staffs.length === 0}
        skeletonColumns={5}
        skeletonRows={7}
        emptyTitle="Chưa có nhân viên"
        emptyDescription="Tạo tài khoản nhân viên mới để bắt đầu."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Nhân viên</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead>Đăng nhập cuối</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="text-xs">
            {staffs.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <p className="font-semibold text-slate-900">{s.fullName}</p>
                  <p className="text-2xs font-mono text-slate-400">
                    {s.phone} {s.email ? `• ${s.email}` : ''}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="w-36">
                    <Select
                      value={s.role}
                      onChange={(e) =>
                        roleMutation.mutate({ id: s.id, role: e.target.value as StaffRole })
                      }
                      className="h-9 text-xs"
                      options={[
                        { label: 'STAFF', value: 'STAFF' },
                        { label: 'MANAGER', value: 'MANAGER' },
                        { label: 'ADMIN', value: 'ADMIN' },
                      ]}
                    />
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="account" status={s.status} />
                </TableCell>
                <TableCell className="text-2xs">
                  {s.lastLoginAt ? formatVNDateTime(s.lastLoginAt) : 'Chưa đăng nhập'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        setEditingStaff(s);
                        setEditFullName(s.fullName);
                        setEditEmail(s.email || '');
                      }}
                      title="Sửa"
                      aria-label="Sửa thông tin"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        resetPwMutation.mutate(s.id, {
                          onSuccess: (res) => setTempCreds(res),
                        })
                      }
                      title="Cấp lại mật khẩu"
                      aria-label="Cấp lại mật khẩu tạm"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </Button>
                    {s.status === 'LOCKED' ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                        onClick={() =>
                          statusMutation.mutate({ id: s.id, payload: { status: 'ACTIVE' } })
                        }
                        title="Mở khóa"
                        aria-label="Mở khóa"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setLockReason('');
                          setLockTarget(s);
                        }}
                        title="Khóa"
                        aria-label="Khóa tài khoản"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      {/* Create Staff Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Thêm nhân viên"
        description="Mật khẩu tạm 12 ký tự sẽ hiển thị một lần sau khi tạo."
      >
        <div className="space-y-4">
          <Input
            label="Số điện thoại"
            required
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="0911223344"
          />
          <Input
            label="Họ và tên"
            required
            value={newFullName}
            onChange={(e) => setNewFullName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            placeholder="Tùy chọn"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
          <Select
            label="Vai trò"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as StaffRole)}
            options={[
              { label: 'STAFF', value: 'STAFF' },
              { label: 'MANAGER', value: 'MANAGER' },
              { label: 'ADMIN', value: 'ADMIN' },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Hủy
            </Button>
            <Button
              disabled={!newPhone.trim() || !newFullName.trim()}
              isLoading={createMutation.isPending}
              onClick={() =>
                createMutation.mutate(
                  {
                    phone: newPhone.trim(),
                    fullName: newFullName.trim(),
                    email: newEmail.trim() || undefined,
                    role: newRole,
                  },
                  {
                    onSuccess: (res) => {
                      setIsCreateOpen(false);
                      setTempCreds({ phone: res.phone, temporaryPassword: res.temporaryPassword });
                    },
                  }
                )
              }
            >
              Tạo tài khoản
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Staff Modal */}
      <Modal
        isOpen={Boolean(editingStaff)}
        onClose={() => setEditingStaff(null)}
        title="Sửa thông tin nhân viên"
      >
        <div className="space-y-4">
          <Input
            label="Họ và tên"
            required
            value={editFullName}
            onChange={(e) => setEditFullName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            value={editEmail}
            onChange={(e) => setEditEmail(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button variant="outline" onClick={() => setEditingStaff(null)}>
              Hủy
            </Button>
            <Button
              isLoading={updateMutation.isPending}
              onClick={() => {
                if (!editingStaff) return;
                updateMutation.mutate(
                  {
                    id: editingStaff.id,
                    payload: { fullName: editFullName.trim(), email: editEmail.trim() || undefined },
                  },
                  { onSuccess: () => setEditingStaff(null) }
                );
              }}
            >
              Lưu thay đổi
            </Button>
          </div>
        </div>
      </Modal>

      {/* Lock Staff Modal */}
      <Modal
        isOpen={Boolean(lockTarget)}
        onClose={() => setLockTarget(null)}
        title={`Khóa nhân viên: ${lockTarget?.fullName || ''}`}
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

      {/* Temporary Password Display Modal */}
      <Modal
        isOpen={Boolean(tempCreds)}
        onClose={() => setTempCreds(null)}
        title="Mật khẩu tạm thời"
        description="Mật khẩu chỉ hiển thị một lần. Hãy sao chép và gửi cho nhân viên."
      >
        {tempCreds && (
          <div className="space-y-4 text-xs">
            <Alert variant="warning">
              <div className="space-y-2">
                <p>
                  Tài khoản: <strong className="font-mono text-sm">{tempCreds.phone}</strong>
                </p>
                <div className="flex items-center justify-between gap-2 bg-white rounded-lg border border-amber-200 px-3 py-2">
                  <code className="font-mono font-bold text-sm text-slate-900">
                    {tempCreds.temporaryPassword}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyPassword(tempCreds.temporaryPassword)}
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                  >
                    Sao chép
                  </Button>
                </div>
              </div>
            </Alert>
            <div className="flex justify-end">
              <Button onClick={() => setTempCreds(null)}>Đóng</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
