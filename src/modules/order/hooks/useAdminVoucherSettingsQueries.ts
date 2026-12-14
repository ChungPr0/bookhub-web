import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  adminVoucherSettingsApi,
  CreateVoucherPayload,
  UpdatePaymentMethodPayload,
  UpdateShippingConfigPayload,
  UpdateVoucherPayload,
} from '../api/adminVoucherSettingsApi';
import { VoucherDiscountType, VoucherState } from '../types/order.types';

export const useAdminVouchersQuery = (
  params: {
    keyword?: string;
    state?: VoucherState;
    discountType?: VoucherDiscountType;
    page?: number;
    size?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'vouchers', params],
    queryFn: () => adminVoucherSettingsApi.searchVouchers(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useVoucherUsagesQuery = (id: number | null, page = 0) => {
  return useQuery({
    queryKey: ['admin', 'vouchers', 'usages', id, page],
    queryFn: () => adminVoucherSettingsApi.getVoucherUsages(id!, page, 15),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
};

export const useCreateVoucherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateVoucherPayload) => adminVoucherSettingsApi.createVoucher(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      toast.success('Tạo mã giảm giá thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể tạo voucher.');
    },
  });
};

export const useUpdateVoucherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateVoucherPayload }) =>
      adminVoucherSettingsApi.updateVoucher(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      toast.success('Cập nhật mã giảm giá thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật voucher.');
    },
  });
};

export const useToggleVoucherStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'ACTIVE' | 'INACTIVE' }) =>
      adminVoucherSettingsApi.toggleVoucherStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      toast.success('Đã cập nhật trạng thái voucher!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể đổi trạng thái voucher.');
    },
  });
};

export const useDeleteVoucherMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminVoucherSettingsApi.deleteVoucher(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      toast.info('Đã xóa mã giảm giá.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa voucher đã được sử dụng.');
    },
  });
};

export const useAdminPaymentMethodsQuery = () => {
  return useQuery({
    queryKey: ['admin', 'payment-methods'],
    queryFn: () => adminVoucherSettingsApi.getAllPaymentMethods(),
    staleTime: 60 * 1000,
  });
};

export const useUpdatePaymentMethodMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdatePaymentMethodPayload }) =>
      adminVoucherSettingsApi.updatePaymentMethod(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'payment-methods'] });
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      toast.success('Cập nhật phương thức thanh toán thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật phương thức thanh toán.');
    },
  });
};

export const useAdminShippingConfigQuery = () => {
  return useQuery({
    queryKey: ['admin', 'shipping', 'configs'],
    queryFn: () => adminVoucherSettingsApi.getShippingConfig(),
    staleTime: 60 * 1000,
  });
};

export const useUpdateShippingConfigMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateShippingConfigPayload) =>
      adminVoucherSettingsApi.updateShippingConfig(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'shipping'] });
      toast.success('Cập nhật cấu hình cước phí vận chuyển thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật cấu hình phí vận chuyển.');
    },
  });
};
