import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2 } from 'lucide-react';
import {
  useSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
} from '../../hooks/useInventoryQueries';
import { SaveSupplierRequest, SupplierDto } from '../../types/inventory.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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

interface SupplierFormProps {
  initial?: SupplierDto | null;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (payload: SaveSupplierRequest) => void;
}

const SupplierForm: React.FC<SupplierFormProps> = ({ initial, isPending, onClose, onSubmit }) => {
  const [name, setName] = useState(initial?.name || '');
  const [contactName, setContactName] = useState(initial?.contactName || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [address, setAddress] = useState(initial?.address || '');
  const [taxCode, setTaxCode] = useState(initial?.taxCode || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Tên nhà cung cấp phải từ 2 đến 150 ký tự.');
      return;
    }
    setError('');
    onSubmit({
      name: name.trim(),
      contactName: contactName.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      taxCode: taxCode.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tên nhà cung cấp"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError('');
        }}
        placeholder="Công ty CP Văn hóa & Truyền thông Nhã Nam"
        error={error || undefined}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Người liên hệ"
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
        />
        <Input
          label="Số điện thoại"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="02435146875"
        />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Mã số thuế"
          value={taxCode}
          onChange={(e) => setTaxCode(e.target.value)}
          placeholder="0101824123"
        />
      </div>
      <Input
        label="Địa chỉ"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending}>
          {initial ? 'Lưu thay đổi' : 'Thêm NCC'}
        </Button>
      </div>
    </form>
  );
};

export const AdminSupplierListPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierDto | null>(null);
  const [deleting, setDeleting] = useState<SupplierDto | null>(null);

  const { data, isLoading } = useSuppliersQuery({
    keyword: keyword.trim() || undefined,
    page,
    size: 15,
  });

  const createMutation = useCreateSupplierMutation();
  const updateMutation = useUpdateSupplierMutation();
  const deleteMutation = useDeleteSupplierMutation();

  const suppliers = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý nhà cung cấp"
        description="Danh bạ đối tác cung ứng sách, thông tin liên hệ và tổng giá trị nhập kho"
        actions={
          canEdit ? (
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setEditing(null);
                setIsModalOpen(true);
              }}
            >
              Thêm NCC
            </Button>
          ) : undefined
        }
      />

      <FilterBar>
        <div className="w-full max-w-sm">
          <Input
            placeholder="Tìm theo tên, MST, SĐT..."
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
        isEmpty={suppliers.length === 0}
        skeletonColumns={canEdit ? 6 : 5}
        skeletonRows={7}
        emptyTitle="Chưa có nhà cung cấp nào"
        emptyDescription="Thêm nhà cung cấp để bắt đầu lập phiếu nhập kho."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Nhà cung cấp</TableHead>
              <TableHead>Liên hệ</TableHead>
              <TableHead>MST</TableHead>
              <TableHead className="text-right">Số phiếu nhập</TableHead>
              <TableHead className="text-right">Tổng giá trị nhập</TableHead>
              {canEdit && <TableHead className="text-right">Thao tác</TableHead>}
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {suppliers.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <p className="font-semibold text-slate-900">{s.name}</p>
                  <p className="text-2xs text-slate-400 line-clamp-1">{s.address || '—'}</p>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-700">{s.contactName || '—'}</p>
                  <p className="text-2xs text-slate-400">
                    {s.phone || '—'} {s.email ? `• ${s.email}` : ''}
                  </p>
                </TableCell>
                <TableCell className="font-mono text-2xs">{s.taxCode || '—'}</TableCell>
                <TableCell className="text-right font-bold">{s.receiptCount}</TableCell>
                <TableCell className="text-right font-bold text-blue-600">
                  {formatVND(s.totalImportCost)}
                </TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setEditing(s);
                          setIsModalOpen(true);
                        }}
                        title="Sửa nhà cung cấp"
                        aria-label="Sửa nhà cung cấp"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleting(s)}
                        title="Xóa nhà cung cấp"
                        aria-label="Xóa nhà cung cấp"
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Cập nhật nhà cung cấp' : 'Thêm mới nhà cung cấp'}
      >
        {isModalOpen && (
          <SupplierForm
            key={editing?.id ?? 'new'}
            initial={editing}
            isPending={createMutation.isPending || updateMutation.isPending}
            onClose={() => setIsModalOpen(false)}
            onSubmit={(payload) => {
              if (editing) {
                updateMutation.mutate(
                  { id: editing.id, payload },
                  { onSuccess: () => setIsModalOpen(false) }
                );
              } else {
                createMutation.mutate(payload, {
                  onSuccess: () => setIsModalOpen(false),
                });
              }
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteMutation.mutate(deleting.id, {
              onSuccess: () => setDeleting(null),
            });
          }
        }}
        title="Xóa nhà cung cấp"
        description={`Bạn có chắc chắn muốn xóa nhà cung cấp "${deleting?.name}"?`}
        variant="destructive"
        confirmLabel="Xóa"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
