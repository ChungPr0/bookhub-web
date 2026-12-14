import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import { OrderStatus } from '@/modules/order/types/order.types';
import {
  AdminAdjustPointsRequest,
  AdminCustomerDetailDto,
  AdminCustomerFilterParams,
  AdminCustomerOrderDto,
  AdminCustomerSummaryDto,
  AdminPointTransactionDto,
  AdminStaffDto,
  AdminStaffFilterParams,
  AdminUpdateCustomerRequest,
  AdminUpdateStatusRequest,
  CreateStaffRequest,
  CreateStaffResponse,
  ResetStaffPasswordResponse,
  StaffRole,
  UpdateStaffRequest,
} from '../types/adminUser.types';

export const adminUserApi = {
  // ==========================================
  // CUSTOMERS (ACU-01 .. ACU-07)
  // ==========================================
  getCustomers: async (
    params: AdminCustomerFilterParams = {}
  ): Promise<PageResponse<AdminCustomerSummaryDto>> => {
    const res = await axiosClient.get<PageResponse<AdminCustomerSummaryDto>>('/admin/customers', {
      params,
    });
    return res.data;
  },

  getCustomerDetail: async (id: number): Promise<AdminCustomerDetailDto> => {
    const res = await axiosClient.get<AdminCustomerDetailDto>(`/admin/customers/${id}`);
    return res.data;
  },

  updateCustomer: async (
    id: number,
    payload: AdminUpdateCustomerRequest
  ): Promise<AdminCustomerSummaryDto> => {
    const res = await axiosClient.put<AdminCustomerSummaryDto>(`/admin/customers/${id}`, payload);
    return res.data;
  },

  updateCustomerStatus: async (
    id: number,
    payload: AdminUpdateStatusRequest
  ): Promise<unknown> => {
    const res = await axiosClient.patch<unknown>(`/admin/customers/${id}/status`, payload);
    return res.data;
  },

  getCustomerOrders: async (
    id: number,
    params: { status?: OrderStatus; page?: number; size?: number } = {}
  ): Promise<PageResponse<AdminCustomerOrderDto>> => {
    const res = await axiosClient.get<PageResponse<AdminCustomerOrderDto>>(
      `/admin/customers/${id}/orders`,
      { params }
    );
    return res.data;
  },

  adjustCustomerPoints: async (
    id: number,
    payload: AdminAdjustPointsRequest
  ): Promise<unknown> => {
    const res = await axiosClient.post<unknown>(`/admin/customers/${id}/points/adjustments`, payload, {
      headers: {
        'Idempotency-Key': crypto.randomUUID(),
      },
    });
    return res.data;
  },

  getCustomerPointsHistory: async (
    id: number,
    page = 0,
    size = 15
  ): Promise<PageResponse<AdminPointTransactionDto>> => {
    const res = await axiosClient.get<PageResponse<AdminPointTransactionDto>>(
      `/admin/customers/${id}/points/history`,
      { params: { page, size } }
    );
    return res.data;
  },

  // ==========================================
  // STAFFS (AST-01 .. AST-07) — /admin/staffs
  // ==========================================
  getStaffs: async (
    params: AdminStaffFilterParams = {}
  ): Promise<PageResponse<AdminStaffDto>> => {
    const res = await axiosClient.get<PageResponse<AdminStaffDto>>('/admin/staffs', { params });
    return res.data;
  },

  getStaffDetail: async (id: number): Promise<AdminStaffDto> => {
    const res = await axiosClient.get<AdminStaffDto>(`/admin/staffs/${id}`);
    return res.data;
  },

  createStaff: async (payload: CreateStaffRequest): Promise<CreateStaffResponse> => {
    const res = await axiosClient.post<CreateStaffResponse>('/admin/staffs', payload);
    return res.data;
  },

  updateStaff: async (id: number, payload: UpdateStaffRequest): Promise<AdminStaffDto> => {
    const res = await axiosClient.put<AdminStaffDto>(`/admin/staffs/${id}`, payload);
    return res.data;
  },

  updateStaffRole: async (id: number, role: StaffRole): Promise<AdminStaffDto> => {
    const res = await axiosClient.patch<AdminStaffDto>(`/admin/staffs/${id}/role`, { role });
    return res.data;
  },

  updateStaffStatus: async (id: number, payload: AdminUpdateStatusRequest): Promise<unknown> => {
    const res = await axiosClient.patch<unknown>(`/admin/staffs/${id}/status`, payload);
    return res.data;
  },

  resetStaffPassword: async (id: number): Promise<ResetStaffPasswordResponse> => {
    const res = await axiosClient.post<ResetStaffPasswordResponse>(
      `/admin/staffs/${id}/reset-password`
    );
    return res.data;
  },
};
