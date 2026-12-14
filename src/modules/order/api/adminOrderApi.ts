import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import { CartResponse } from '@/modules/cart/types/cart.types';
import {
  AdminBankTransferConfirmRequest,
  AdminCancelOrderRequest,
  AdminCartSummaryDto,
  AdminOrderDetailDto,
  AdminOrderFilterParams,
  AdminOrderHistoryDto,
  AdminOrderStatusCountDto,
  AdminOrderSummaryDto,
  AdminRefundOrderRequest,
  AdminReturnOrderRequest,
  AdminUpdateStatusRequest,
} from '../types/adminOrder.types';

export const adminOrderApi = {
  // AOR-01
  searchOrders: async (
    params: AdminOrderFilterParams = {}
  ): Promise<PageResponse<AdminOrderSummaryDto>> => {
    const res = await axiosClient.get<PageResponse<AdminOrderSummaryDto>>('/admin/orders', {
      params,
    });
    return res.data;
  },

  // AOR-02
  getStatusCounts: async (): Promise<AdminOrderStatusCountDto> => {
    const res = await axiosClient.get<AdminOrderStatusCountDto>('/admin/orders/status-counts');
    return res.data;
  },

  // AOR-03
  getOrderDetail: async (id: number): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.get<AdminOrderDetailDto>(`/admin/orders/${id}`);
    return res.data;
  },

  // AOR-04
  updateOrderStatus: async (
    id: number,
    payload: AdminUpdateStatusRequest
  ): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.patch<AdminOrderDetailDto>(`/admin/orders/${id}/status`, payload);
    return res.data;
  },

  // AOR-05
  cancelOrder: async (
    id: number,
    payload: AdminCancelOrderRequest
  ): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.post<AdminOrderDetailDto>(`/admin/orders/${id}/cancel`, payload);
    return res.data;
  },

  // AOR-06
  confirmBankTransfer: async (
    id: number,
    payload: AdminBankTransferConfirmRequest
  ): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.post<AdminOrderDetailDto>(
      `/admin/orders/${id}/payment-confirmation`,
      payload
    );
    return res.data;
  },

  // AOR-07
  returnOrder: async (
    id: number,
    payload: AdminReturnOrderRequest
  ): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.post<AdminOrderDetailDto>(`/admin/orders/${id}/return`, payload);
    return res.data;
  },

  // AOR-08
  refundOrder: async (
    id: number,
    payload: AdminRefundOrderRequest,
    idempotencyKey?: string
  ): Promise<AdminOrderDetailDto> => {
    const res = await axiosClient.post<AdminOrderDetailDto>(
      `/admin/orders/${id}/refund`,
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey || crypto.randomUUID(),
        },
      }
    );
    return res.data;
  },

  // AOR-09
  getOrderHistory: async (id: number): Promise<AdminOrderHistoryDto[]> => {
    const res = await axiosClient.get<AdminOrderHistoryDto[]>(`/admin/orders/${id}/history`);
    return res.data;
  },

  // ADM-CRT-01
  searchCarts: async (
    params: { keyword?: string; hasItems?: boolean; page?: number; size?: number } = {}
  ): Promise<PageResponse<AdminCartSummaryDto>> => {
    const res = await axiosClient.get<PageResponse<AdminCartSummaryDto>>('/admin/carts', {
      params,
    });
    return res.data;
  },

  // ADM-CRT-02
  getCartDetail: async (cartId: number): Promise<CartResponse> => {
    const res = await axiosClient.get<CartResponse>(`/admin/carts/${cartId}`);
    return res.data;
  },
};
