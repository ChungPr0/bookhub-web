import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  PaymentMethodDto,
  VoucherDiscountType,
  VoucherDto,
  VoucherState,
} from '../types/order.types';

export interface CreateVoucherPayload {
  code: string;
  name: string;
  description?: string;
  discountType: VoucherDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount: number;
  usageLimit?: number | null;
  usageLimitPerCustomer: number;
  startDate: string;
  expirationDate: string;
}

export interface UpdateVoucherPayload {
  name: string;
  description?: string;
  discountType?: VoucherDiscountType;
  discountValue?: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number;
  usageLimit?: number | null;
  usageLimitPerCustomer?: number;
  startDate?: string;
  expirationDate: string;
}

export interface VoucherUsageDto {
  id: number;
  voucherCode: string;
  orderId: number;
  orderCode: string;
  customerId: number;
  customerName: string;
  discountAmount: number;
  usedAt: string;
  releasedAt?: string | null;
}

export interface UpdatePaymentMethodPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  transferContentTemplate?: string;
}

export interface ShippingConfigDto {
  standardBaseFee: number;
  expressBaseFee: number;
  sameDayBaseFee: number;
  freeShippingThreshold: number;
  maxFreeShippingSubsidy: number;
  standardMaxWeightGram: number;
  overweightUnitGram: number;
  overweightSurcharge: number;
  updatedAt?: string | null;
}

export type UpdateShippingConfigPayload = Omit<ShippingConfigDto, 'updatedAt'>;

export const adminVoucherSettingsApi = {
  // AVC-01
  searchVouchers: async (
    params: {
      keyword?: string;
      state?: VoucherState;
      discountType?: VoucherDiscountType;
      page?: number;
      size?: number;
    } = {}
  ): Promise<PageResponse<VoucherDto>> => {
    const res = await axiosClient.get<PageResponse<VoucherDto>>('/admin/vouchers', { params });
    return res.data;
  },

  // AVC-02
  getVoucherById: async (id: number): Promise<VoucherDto> => {
    const res = await axiosClient.get<VoucherDto>(`/admin/vouchers/${id}`);
    return res.data;
  },

  // AVC-03
  createVoucher: async (payload: CreateVoucherPayload): Promise<VoucherDto> => {
    const res = await axiosClient.post<VoucherDto>('/admin/vouchers', payload);
    return res.data;
  },

  // AVC-04
  updateVoucher: async (id: number, payload: UpdateVoucherPayload): Promise<VoucherDto> => {
    const res = await axiosClient.put<VoucherDto>(`/admin/vouchers/${id}`, payload);
    return res.data;
  },

  // AVC-05
  toggleVoucherStatus: async (id: number, status: 'ACTIVE' | 'INACTIVE'): Promise<VoucherDto> => {
    const res = await axiosClient.patch<VoucherDto>(`/admin/vouchers/${id}/status`, { status });
    return res.data;
  },

  // AVC-06
  deleteVoucher: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/vouchers/${id}`);
  },

  // AVC-07
  getVoucherUsages: async (
    id: number,
    page = 0,
    size = 15
  ): Promise<PageResponse<VoucherUsageDto>> => {
    const res = await axiosClient.get<PageResponse<VoucherUsageDto>>(
      `/admin/vouchers/${id}/usages`,
      { params: { page, size } }
    );
    return res.data;
  },

  // APM-01
  getAllPaymentMethods: async (): Promise<PaymentMethodDto[]> => {
    const res = await axiosClient.get<PaymentMethodDto[]>('/admin/payment-methods');
    return res.data;
  },

  // APM-02
  updatePaymentMethod: async (
    id: number,
    payload: UpdatePaymentMethodPayload
  ): Promise<PaymentMethodDto> => {
    const res = await axiosClient.patch<PaymentMethodDto>(`/admin/payment-methods/${id}`, payload);
    return res.data;
  },

  // SHP-04
  getShippingConfig: async (): Promise<ShippingConfigDto> => {
    const res = await axiosClient.get<ShippingConfigDto>('/admin/shipping/configs');
    return res.data;
  },

  // SHP-05
  updateShippingConfig: async (
    payload: UpdateShippingConfigPayload
  ): Promise<ShippingConfigDto> => {
    const res = await axiosClient.put<ShippingConfigDto>('/admin/shipping/configs', payload);
    return res.data;
  },
};
