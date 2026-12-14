import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminUserApi } from '../api/adminUserApi';
import { OrderStatus } from '@/modules/order/types/order.types';
import {
  AdminAdjustPointsRequest,
  AdminCustomerFilterParams,
  AdminStaffFilterParams,
  AdminUpdateCustomerRequest,
  AdminUpdateStatusRequest,
  CreateStaffRequest,
  StaffRole,
  UpdateStaffRequest,
} from '../types/adminUser.types';

// CUSTOMERS (ACU-01 .. ACU-07)
export const useAdminCustomersQuery = (params: AdminCustomerFilterParams = {}) => {
  return useQuery({
    queryKey: ['admin', 'customers', params],
    queryFn: () => adminUserApi.getCustomers(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminCustomerDetailQuery = (id: number) => {
  return useQuery({
    queryKey: ['admin', 'customers', 'detail', id],
    queryFn: () => adminUserApi.getCustomerDetail(id),
    enabled: id > 0,
    staleTime: 20 * 1000,
  });
};

export const useAdminCustomerOrdersQuery = (
  id: number,
  params: { status?: OrderStatus; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'customers', 'orders', id, params],
    queryFn: () => adminUserApi.getCustomerOrders(id, params),
    enabled: id > 0,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminCustomerPointsHistoryQuery = (id: number, page = 0) => {
  return useQuery({
    queryKey: ['admin', 'customers', 'points', id, page],
    queryFn: () => adminUserApi.getCustomerPointsHistory(id, page, 15),
    enabled: id > 0,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminUpdateCustomerMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminUpdateCustomerRequest) => adminUserApi.updateCustomer(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Cập nhật hồ sơ khách hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật thông tin khách hàng.');
    },
  });
};

export const useAdminUpdateCustomerStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AdminUpdateStatusRequest }) =>
      adminUserApi.updateCustomerStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Cập nhật trạng thái tài khoản khách hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật trạng thái khách hàng.');
    },
  });
};

export const useAdminAdjustCustomerPointsMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminAdjustPointsRequest) =>
      adminUserApi.adjustCustomerPoints(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Điều chỉnh điểm thưởng khách hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể điều chỉnh điểm thưởng.');
    },
  });
};

// STAFFS (AST-01 .. AST-07)
export const useAdminStaffsQuery = (params: AdminStaffFilterParams = {}) => {
  return useQuery({
    queryKey: ['admin', 'staffs', params],
    queryFn: () => adminUserApi.getStaffs(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCreateStaffMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffRequest) => adminUserApi.createStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staffs'] });
      toast.success('Tạo tài khoản nhân viên thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể tạo tài khoản nhân viên.');
    },
  });
};

export const useUpdateStaffMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateStaffRequest }) =>
      adminUserApi.updateStaff(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staffs'] });
      toast.success('Cập nhật thông tin nhân viên thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật nhân viên.');
    },
  });
};

export const useUpdateStaffRoleMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: StaffRole }) =>
      adminUserApi.updateStaffRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staffs'] });
      toast.success('Cập nhật vai trò nhân sự thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể đổi vai trò nhân sự.');
    },
  });
};

export const useUpdateStaffStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AdminUpdateStatusRequest }) =>
      adminUserApi.updateStaffStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staffs'] });
      toast.success('Cập nhật trạng thái nhân sự thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật trạng thái nhân sự.');
    },
  });
};

export const useResetStaffPasswordMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminUserApi.resetStaffPassword(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staffs'] });
      toast.success('Đã cấp lại mật khẩu tạm thời cho nhân viên!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cấp lại mật khẩu.');
    },
  });
};
