import React, { useState } from 'react';
import { Plus, Search, Edit3, Power, Trash2, History } from 'lucide-react';
import {
  useAdminVouchersQuery,
  useVoucherUsagesQuery,
  useCreateVoucherMutation,
  useUpdateVoucherMutation,
  useToggleVoucherStatusMutation,
  useDeleteVoucherMutation,
} from '../../hooks/useAdminVoucherSettingsQueries';
import { CreateVoucherPayload, UpdateVoucherPayload } from '../../api/adminVoucherSettingsApi';
import { VoucherDiscountType, VoucherDto, VoucherState } from '../../types/order.types';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmModal } from '@/components/common/ConfirmModal';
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

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  return iso.slice(0, 16);
}

function toOffsetDateTime(localDt: string): string {
  if (!localDt) return new Date().toISOString();
  return new Date(localDt).toISOString();
}

interface VoucherFormProps {
  initial?: VoucherDto | null;
  isPending: boolean;
  onClose: () => void;
  onCreate: (payload: CreateVoucherPayload) => void;
  onUpdate: (id: number, payload: UpdateVoucherPayload) => void;
}

const VoucherForm: React.FC<VoucherFormProps> = ({
  initial,
  isPending,
  onClose,
  onCreate,
  onUpdate,
}) => {
  const isEdit = Boolean(initial);
  const lockFinancials = Boolean(initial && initial.usedCount > 0);

  const [code, setCode] = useState(initial?.code || '');
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [discountType, setDiscountType] = useState<VoucherDiscountType>(
    initial?.discountType || 'FIXED_AMOUNT'
  );
  const [discountValue, setDiscountValue] = useState(String(initial?.discountValue ?? 10000));
  const [maxDiscountAmount, setMaxDiscountAmount] = useState(
    initial?.maxDiscountAmount ? String(initial.maxDiscountAmount) : ''
  );
  const [minOrderAmount, setMinOrderAmount] = useState(String(initial?.minOrderAmount ?? 0));
  const [usageLimit, setUsageLimit] = useState(initial?.usageLimit ? String(initial.usageLimit) : '');
  const [usageLimitPerCustomer, setUsageLimitPerCustomer] = useState(
    String(initial?.usageLimitPerCustomer ?? 1)
  );
  const [startDate, setStartDate] = useState(
    () => toLocalDateTimeInput(initial?.startDate) || new Date().toISOString().slice(0, 16)
  );
  const [expirationDate, setExpirationDate] = useState(
    () =>
      toLocalDateTimeInput(initial?.expirationDate) ||
      new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 16)
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!isEdit && !/^[A-Z0-9_]{3,30}$/.test(cleanCode)) {
      setError('Mã voucher chỉ gồm chữ IN HOA, số, dấu gạch dưới (3-30 ký tự).');
      return;
    }
    if (!name.trim()) {
      setError('Tên voucher không được để trống.');
      return;
    }
    setError('');

    if (isEdit && initial) {
      onUpdate(initial.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        discountType: lockFinancials ? undefined : discountType,
        discountValue: lockFinancials ? undefined : Number(discountValue),
        maxDiscountAmount:
          lockFinancials || !maxDiscountAmount ? undefined : Number(maxDiscountAmount),
        minOrderAmount: lockFinancials ? undefined : Number(minOrderAmount),
        usageLimit: usageLimit ? Number(usageLimit) : undefined,
        usageLimitPerCustomer: Number(usageLimitPerCustomer) || 1,
        startDate: toOffsetDateTime(startDate),
        expirationDate: toOffsetDateTime(expirationDate),
      });
    } else {
      onCreate({
        code: cleanCode,
        name: name.trim(),
        description: description.trim() || undefined,
        discountType,
        discountValue: Number(discountValue),
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        minOrderAmount: Number(minOrderAmount) || 0,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        usageLimitPerCustomer: Number(usageLimitPerCustomer) || 1,
        startDate: toOffsetDateTime(startDate),
        expirationDate: toOffsetDateTime(expirationDate),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}
      {lockFinancials && (
        <Alert variant="warning">
          Voucher đã có lượt sử dụng — các thông số giảm giá cốt lõi bị khóa để bảo toàn lịch sử đơn.
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Mã voucher"
          required
          disabled={isEdit}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="BOOKHUB20K"
        />
        <Input
          label="Tên hiển thị"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Giảm 20K cho đơn từ 150K"
        />
        <Select
          label="Loại giảm giá"
          disabled={lockFinancials}
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as VoucherDiscountType)}
          options={[
            { label: 'Giảm số tiền cố định', value: 'FIXED_AMOUNT' },
            { label: 'Giảm theo phần trăm', value: 'PERCENTAGE' },
          ]}
        />
        <Input
          label={discountType === 'PERCENTAGE' ? 'Phần trăm giảm (%)' : 'Số tiền giảm (₫)'}
          type="number"
          required
          disabled={lockFinancials}
          min={1}
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
        />
        {discountType === 'PERCENTAGE' && (
          <Input
            label="Giảm tối đa (₫)"
            type="number"
            disabled={lockFinancials}
            min={0}
            value={maxDiscountAmount}
            onChange={(e) => setMaxDiscountAmount(e.target.value)}
          />
        )}
        <Input
          label="Đơn tối thiểu (₫)"
          type="number"
          disabled={lockFinancials}
          min={0}
          value={minOrderAmount}
          onChange={(e) => setMinOrderAmount(e.target.value)}
        />
        <Input
          label="Tổng lượt dùng"
          placeholder="Không giới hạn"
          type="number"
          min={1}
          value={usageLimit}
          onChange={(e) => setUsageLimit(e.target.value)}
        />
        <Input
          label="Lượt dùng / khách"
          type="number"
          required
          min={1}
          value={usageLimitPerCustomer}
          onChange={(e) => setUsageLimitPerCustomer(e.target.value)}
        />
        <Input
          label="Ngày bắt đầu"
          type="datetime-local"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <Input
          label="Ngày hết hạn"
          type="datetime-local"
          required
          value={expirationDate}
          onChange={(e) => setExpirationDate(e.target.value)}
        />
      </div>

      <Textarea
        label="Mô tả điều kiện"
        rows={2}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending}>
          {isEdit ? 'Lưu thay đổi' : 'Tạo voucher'}
        </Button>
      </div>
    </form>
  );
};

export const AdminVoucherListPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [state, setState] = useState<VoucherState | undefined>();
  const [discountType, setDiscountType] = useState<VoucherDiscountType | undefined>();
  const [page, setPage] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<VoucherDto | null>(null);
  const [deleting, setDeleting] = useState<VoucherDto | null>(null);
  const [usageVoucherId, setUsageVoucherId] = useState<number | null>(null);

  const { data, isLoading } = useAdminVouchersQuery({
    keyword: keyword.trim() || undefined,
    state,
    discountType,
    page,
    size: 15,
  });
  const { data: usagesPage, isLoading: isLoadingUsages } = useVoucherUsagesQuery(usageVoucherId);

  const createMutation = useCreateVoucherMutation();
  const updateMutation = useUpdateVoucherMutation();
  const toggleMutation = useToggleVoucherStatusMutation();
  const deleteMutation = useDeleteVoucherMutation();

  const vouchers = data?.items || [];
  const pageMetadata = data?.page;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý mã giảm giá"
        description="Tạo mới, cấu hình điều kiện áp dụng, bật/tắt và theo dõi lượt sử dụng voucher"
        actions={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditing(null);
              setIsFormOpen(true);
            }}
          >
            Tạo voucher
          </Button>
        }
      />

      <FilterBar>
        <div className="flex-1 min-w-[220px]">
          <Input
            placeholder="Tìm theo mã hoặc tên voucher..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={state || ''}
            onChange={(e) => {
              setState((e.target.value as VoucherState) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả hiệu lực', value: '' },
              { label: 'Đang chạy', value: 'ACTIVE' },
              { label: 'Sắp diễn ra', value: 'UPCOMING' },
              { label: 'Hết hạn', value: 'EXPIRED' },
              { label: 'Hết lượt', value: 'EXHAUSTED' },
              { label: 'Đang tắt', value: 'DISABLED' },
            ]}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={discountType || ''}
            onChange={(e) => {
              setDiscountType((e.target.value as VoucherDiscountType) || undefined);
              setPage(0);
            }}
            options={[
              { label: 'Tất cả loại giảm', value: '' },
              { label: 'Số tiền cố định', value: 'FIXED_AMOUNT' },
              { label: 'Phần trăm (%)', value: 'PERCENTAGE' },
            ]}
          />
        </div>
      </FilterBar>

      <DataTableContainer
        isLoading={isLoading}
        isEmpty={vouchers.length === 0}
        skeletonColumns={6}
        skeletonRows={7}
        emptyTitle="Chưa có mã giảm giá nào"
        emptyDescription="Tạo voucher mới để kích cầu mua sắm trên cửa hàng."
        page={pageMetadata}
        onPageChange={(p) => setPage(p)}
      >
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Mã / Tên</TableHead>
              <TableHead>Mức giảm</TableHead>
              <TableHead className="text-right">Đã dùng / Giới hạn</TableHead>
              <TableHead>Hiệu lực</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </tr>
          </TableHeader>
          <TableBody className="tabular-nums text-xs">
            {vouchers.map((v) => (
              <TableRow key={v.id}>
                <TableCell>
                  <p className="font-mono font-bold text-blue-600">{v.code}</p>
                  <p className="font-semibold text-slate-800">{v.name}</p>
                </TableCell>
                <TableCell>
                  <p className="font-bold text-slate-900">
                    {v.discountType === 'PERCENTAGE'
                      ? `Giảm ${v.discountValue}%`
                      : `Giảm ${formatVND(v.discountValue)}`}
                  </p>
                  <p className="text-3xs text-slate-400">
                    Đơn từ {formatVND(v.minOrderAmount)}
                    {v.maxDiscountAmount ? ` • Tối đa ${formatVND(v.maxDiscountAmount)}` : ''}
                  </p>
                </TableCell>
                <TableCell className="text-right font-bold">
                  {v.usedCount} / {v.usageLimit ?? '∞'}
                </TableCell>
                <TableCell className="text-2xs">
                  <p>{formatVNDateTime(v.startDate)}</p>
                  <p className="text-slate-400">→ {formatVNDateTime(v.expirationDate)}</p>
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge domain="voucher" status={v.state || v.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setUsageVoucherId(v.id)}
                      title="Lịch sử sử dụng"
                      aria-label="Lịch sử sử dụng"
                    >
                      <History className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        setEditing(v);
                        setIsFormOpen(true);
                      }}
                      title="Sửa voucher"
                      aria-label="Sửa voucher"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-slate-500 hover:text-amber-600 hover:bg-amber-50"
                      onClick={() =>
                        toggleMutation.mutate({
                          id: v.id,
                          status: v.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                        })
                      }
                      title="Bật tắt voucher"
                      aria-label="Bật tắt voucher"
                    >
                      <Power className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleting(v)}
                      title="Xóa voucher"
                      aria-label="Xóa voucher"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editing ? `Cập nhật voucher ${editing.code}` : 'Tạo mã giảm giá mới'}
      >
        {isFormOpen && (
          <VoucherForm
            key={editing?.id ?? 'new'}
            initial={editing}
            isPending={createMutation.isPending || updateMutation.isPending}
            onClose={() => setIsFormOpen(false)}
            onCreate={(payload) =>
              createMutation.mutate(payload, { onSuccess: () => setIsFormOpen(false) })
            }
            onUpdate={(id, payload) =>
              updateMutation.mutate({ id, payload }, { onSuccess: () => setIsFormOpen(false) })
            }
          />
        )}
      </Modal>

      {/* Usage History Modal (AVC-07) */}
      <Modal
        isOpen={usageVoucherId !== null}
        onClose={() => setUsageVoucherId(null)}
        title="Lịch sử sử dụng Voucher"
      >
        {isLoadingUsages ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : !usagesPage || usagesPage.items.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-400">Chưa có đơn hàng nào dùng mã này.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
            {usagesPage.items.map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono font-bold text-slate-900">#{u.orderCode}</p>
                  <p className="text-2xs text-slate-500">
                    {u.customerName} • {formatVNDateTime(u.usedAt)}
                  </p>
                </div>
                <span className="font-bold text-emerald-600">-{formatVND(u.discountAmount)}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteMutation.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
          }
        }}
        title="Xóa mã giảm giá"
        description={`Bạn có chắc chắn muốn xóa voucher "${deleting?.code}"?`}
        variant="destructive"
        confirmLabel="Xóa"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
