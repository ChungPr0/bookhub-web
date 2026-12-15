import React, { useState } from 'react';
import { CreditCard, Pencil, Truck, Save } from 'lucide-react';
import {
  useAdminPaymentMethodsQuery,
  useUpdatePaymentMethodMutation,
  useAdminShippingConfigQuery,
  useUpdateShippingConfigMutation,
} from '../../hooks/useAdminVoucherSettingsQueries';
import {
  ShippingConfigDto,
  UpdatePaymentMethodPayload,
} from '../../api/adminVoucherSettingsApi';
import { PaymentMethodDto } from '../../types/order.types';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { Skeleton } from '@/components/ui/Skeleton';

interface ShippingFormProps {
  initial: ShippingConfigDto;
  canEdit: boolean;
  isPending: boolean;
  onSave: (payload: Omit<ShippingConfigDto, 'updatedAt'>) => void;
}

const ShippingConfigForm: React.FC<ShippingFormProps> = ({
  initial,
  canEdit,
  isPending,
  onSave,
}) => {
  const [standardBaseFee, setStandardBaseFee] = useState(String(initial.standardBaseFee));
  const [expressBaseFee, setExpressBaseFee] = useState(String(initial.expressBaseFee));
  const [sameDayBaseFee, setSameDayBaseFee] = useState(String(initial.sameDayBaseFee));
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    String(initial.freeShippingThreshold)
  );
  const [maxFreeShippingSubsidy, setMaxFreeShippingSubsidy] = useState(
    String(initial.maxFreeShippingSubsidy)
  );
  const [standardMaxWeightGram, setStandardMaxWeightGram] = useState(
    String(initial.standardMaxWeightGram)
  );
  const [overweightUnitGram, setOverweightUnitGram] = useState(String(initial.overweightUnitGram));
  const [overweightSurcharge, setOverweightSurcharge] = useState(
    String(initial.overweightSurcharge)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      standardBaseFee: Number(standardBaseFee) || 0,
      expressBaseFee: Number(expressBaseFee) || 0,
      sameDayBaseFee: Number(sameDayBaseFee) || 0,
      freeShippingThreshold: Number(freeShippingThreshold) || 0,
      maxFreeShippingSubsidy: Number(maxFreeShippingSubsidy) || 0,
      standardMaxWeightGram: Number(standardMaxWeightGram) || 2000,
      overweightUnitGram: Number(overweightUnitGram) || 500,
      overweightSurcharge: Number(overweightSurcharge) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          label="Cước tiêu chuẩn (₫)"
          type="number"
          disabled={!canEdit}
          value={standardBaseFee}
          onChange={(e) => setStandardBaseFee(e.target.value)}
        />
        <Input
          label="Cước giao nhanh (₫)"
          type="number"
          disabled={!canEdit}
          value={expressBaseFee}
          onChange={(e) => setExpressBaseFee(e.target.value)}
        />
        <Input
          label="Cước hỏa tốc 4h (₫)"
          type="number"
          disabled={!canEdit}
          value={sameDayBaseFee}
          onChange={(e) => setSameDayBaseFee(e.target.value)}
        />
        <Input
          label="Ngưỡng Freeship (₫)"
          type="number"
          disabled={!canEdit}
          value={freeShippingThreshold}
          onChange={(e) => setFreeShippingThreshold(e.target.value)}
        />
        <Input
          label="Hỗ trợ Freeship tối đa (₫)"
          type="number"
          disabled={!canEdit}
          value={maxFreeShippingSubsidy}
          onChange={(e) => setMaxFreeShippingSubsidy(e.target.value)}
        />
        <Input
          label="Cân nặng cơ bản (gram)"
          type="number"
          disabled={!canEdit}
          value={standardMaxWeightGram}
          onChange={(e) => setStandardMaxWeightGram(e.target.value)}
        />
        <Input
          label="Đơn vị vượt cân (gram)"
          type="number"
          disabled={!canEdit}
          value={overweightUnitGram}
          onChange={(e) => setOverweightUnitGram(e.target.value)}
        />
        <Input
          label="Phụ phí vượt cân (₫)"
          type="number"
          disabled={!canEdit}
          value={overweightSurcharge}
          onChange={(e) => setOverweightSurcharge(e.target.value)}
        />
      </div>

      {canEdit && (
        <div className="flex justify-end">
          <Button type="submit" isLoading={isPending} leftIcon={<Save className="w-4 h-4" />}>
            Lưu cấu hình
          </Button>
        </div>
      )}
    </form>
  );
};

interface BankAccountFormProps {
  method: PaymentMethodDto;
  isPending: boolean;
  onCancel: () => void;
  onSave: (payload: UpdatePaymentMethodPayload) => void;
}

const BankAccountForm: React.FC<BankAccountFormProps> = ({
  method,
  isPending,
  onCancel,
  onSave,
}) => {
  const [bankName, setBankName] = useState(method.bankInfo?.bankName ?? '');
  const [accountNumber, setAccountNumber] = useState(method.bankInfo?.accountNumber ?? '');
  const [accountName, setAccountName] = useState(method.bankInfo?.accountName ?? '');
  const [transferContentTemplate, setTransferContentTemplate] = useState(
    method.bankInfo?.transferContentTemplate ?? 'BOOKHUB {orderCode}'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
      transferContentTemplate: transferContentTemplate.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Ngân hàng"
        required
        placeholder="VD: MB Bank, Vietcombank, Techcombank, BIDV..."
        helperText="Nhập tên ngân hàng (MB Bank, Vietcombank, Techcombank, BIDV, ACB, TPBank, VPBank...) hoặc mã BIN 6 số để tạo mã VietQR chính xác."
        value={bankName}
        onChange={(e) => setBankName(e.target.value)}
      />
      <Input
        label="Số tài khoản"
        required
        placeholder="Nhập số tài khoản nhận tiền"
        value={accountNumber}
        onChange={(e) => setAccountNumber(e.target.value)}
      />
      <Input
        label="Chủ tài khoản"
        required
        placeholder="VD: NGUYEN VAN A"
        value={accountName}
        onChange={(e) => setAccountName(e.target.value)}
      />
      <Input
        label="Mẫu nội dung chuyển khoản"
        placeholder="BOOKHUB {orderCode}"
        helperText="Dùng {orderCode} để hệ thống tự động điền mã đơn hàng."
        value={transferContentTemplate}
        onChange={(e) => setTransferContentTemplate(e.target.value)}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isPending} leftIcon={<Save className="w-4 h-4" />}>
          Lưu tài khoản
        </Button>
      </div>
    </form>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';

  const { data: paymentMethods = [], isLoading: isLoadingPm } = useAdminPaymentMethodsQuery();
  const { data: shippingConfig, isLoading: isLoadingShip } = useAdminShippingConfigQuery();

  const updatePmMutation = useUpdatePaymentMethodMutation();
  const updateShipMutation = useUpdateShippingConfigMutation();
  const [editingBankMethod, setEditingBankMethod] = useState<PaymentMethodDto | null>(null);

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        title="Cấu hình thanh toán & vận chuyển"
        description="Quản lý bật/tắt cổng thanh toán, thông tin chuyển khoản ngân hàng và biểu phí vận chuyển toàn hệ thống"
      />

      {/* Payment Methods */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
          <CreditCard className="w-4 h-4 text-blue-600" /> Phương thức thanh toán
        </div>

        {isLoadingPm ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paymentMethods.map((pm) => (
              <div
                key={pm.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">{pm.name}</span>
                    <Badge variant="outline" size="sm" className="font-mono">
                      {pm.code}
                    </Badge>
                    <Badge variant={pm.isActive ? 'success' : 'destructive'} size="sm" dot>
                      {pm.isActive ? 'Đang bật' : 'Đang tắt'}
                    </Badge>
                  </div>
                  {pm.description && <p className="text-slate-500">{pm.description}</p>}
                  {pm.bankInfo && (
                    <p className="text-2xs text-slate-500 font-mono">
                      {pm.bankInfo.bankName} • STK: {pm.bankInfo.accountNumber} •{' '}
                      {pm.bankInfo.accountName}
                    </p>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-3 shrink-0">
                    {pm.code === 'BANK_TRANSFER' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leftIcon={<Pencil className="w-3.5 h-3.5" />}
                        onClick={() => setEditingBankMethod(pm)}
                      >
                        Sửa tài khoản
                      </Button>
                    )}
                    <Switch
                      checked={pm.isActive}
                      disabled={updatePmMutation.isPending}
                      label={pm.isActive ? 'Đang bật' : 'Đang tắt'}
                      ariaLabel={`Bật tắt phương thức ${pm.name}`}
                      onChange={(checked) =>
                        updatePmMutation.mutate({
                          id: pm.id,
                          payload: { isActive: checked },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Shipping Config */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
          <Truck className="w-4 h-4 text-blue-600" /> Cấu hình cước phí vận chuyển
        </div>

        {isLoadingShip || !shippingConfig ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <ShippingConfigForm
            key={shippingConfig.updatedAt || 'init'}
            initial={shippingConfig}
            canEdit={isAdmin}
            isPending={updateShipMutation.isPending}
            onSave={(payload) => updateShipMutation.mutate(payload)}
          />
        )}
      </Card>
      <Modal
        isOpen={Boolean(editingBankMethod)}
        onClose={() => setEditingBankMethod(null)}
        title="Cập nhật tài khoản ngân hàng"
        description="Thông tin này sẽ hiển thị cùng mã VietQR khi khách chọn thanh toán chuyển khoản."
      >
        {editingBankMethod && (
          <BankAccountForm
            key={editingBankMethod.id}
            method={editingBankMethod}
            isPending={updatePmMutation.isPending}
            onCancel={() => setEditingBankMethod(null)}
            onSave={(payload) => {
              updatePmMutation.mutate(
                { id: editingBankMethod.id, payload },
                { onSuccess: () => setEditingBankMethod(null) }
              );
            }}
          />
        )}
      </Modal>
    </div>
  );
};
