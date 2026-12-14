import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { addressSchema, AddressFormData } from '../schemas/userSchemas';
import { AddressDto } from '../types/user.types';

export interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AddressFormData) => void;
  initialData?: AddressDto | null;
  isLoading?: boolean;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      receiverName: '',
      receiverPhone: '',
      province: 'Hà Nội',
      district: '',
      ward: '',
      detailAddress: '',
      isDefault: false,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        receiverName: initialData.receiverName || initialData.recipientName || '',
        receiverPhone: initialData.receiverPhone || initialData.phone || '',
        province: initialData.province || 'Hà Nội',
        district: initialData.district || '',
        ward: initialData.ward || '',
        detailAddress: initialData.detailAddress || '',
        isDefault: Boolean(initialData.isDefault),
      });
    } else {
      reset({
        receiverName: '',
        receiverPhone: '',
        province: 'Hà Nội',
        district: '',
        ward: '',
        detailAddress: '',
        isDefault: false,
      });
    }
  }, [initialData, reset, isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Người nhận"
            placeholder="Nguyễn Văn A"
            required
            error={errors.receiverName?.message}
            {...register('receiverName')}
          />
          <Input
            label="Số điện thoại"
            placeholder="0988888888"
            required
            error={errors.receiverPhone?.message}
            {...register('receiverPhone')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Tỉnh / Thành phố"
            placeholder="Hà Nội"
            required
            error={errors.province?.message}
            {...register('province')}
          />
          <Input
            label="Quận / Huyện"
            placeholder="Cầu Giấy"
            required
            error={errors.district?.message}
            {...register('district')}
          />
          <Input
            label="Phường / Xã"
            placeholder="Dịch Vọng Hậu"
            required
            error={errors.ward?.message}
            {...register('ward')}
          />
        </div>

        <Input
          label="Địa chỉ chi tiết"
          placeholder="Số nhà, tòa nhà, tên đường"
          required
          error={errors.detailAddress?.message}
          {...register('detailAddress')}
        />

        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
          <Checkbox
            label="Đặt làm địa chỉ mặc định"
            description="Tự động chọn khi đặt hàng"
            {...register('isDefault')}
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Hủy
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Lưu địa chỉ
          </Button>
        </div>
      </form>
    </Modal>
  );
};
