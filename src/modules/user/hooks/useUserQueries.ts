import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userApi } from '../api/userApi';
import { useAuthStore, UserRole } from '@/modules/auth/store/useAuthStore';
import {
  AddressDto,
  CreateAddressRequest,
  CreateStaffRequest,
  UpdateProfileRequest,
} from '../types/user.types';

export const useUserProfileQuery = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const canQueryCustomer = isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;
  return useQuery({
    queryKey: ['user', 'profile'],
    queryFn: () => userApi.getProfile(),
    enabled: canQueryCustomer,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const currentUser = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) => userApi.updateProfile(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'profile'], data);
      if (currentUser) {
        setUser({
          ...currentUser,
          fullName: data.fullName,
          avatarUrl: data.avatarUrl || undefined,
        });
      }
      toast.success('Cập nhật thông tin cá nhân thành công');
    },
    onError: (err: any) => {
      if (err?.code === 'EMAIL_ALREADY_IN_USE') {
        toast.error('Địa chỉ email đã được sử dụng bởi một tài khoản khác');
      } else {
        toast.error(err?.message || 'Cập nhật thông tin không thành công');
      }
    },
  });
};

export const useUploadAvatarMutation = () => {
  return useMutation({
    mutationFn: (file: File) => userApi.uploadAvatar(file),
    onError: (err: any) => {
      toast.error(err?.message || 'Không thể tải ảnh lên. Vui lòng thử lại');
    },
  });
};

export const useUserPointsQuery = (params?: { type?: string; page?: number; size?: number }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const canQueryCustomer = isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;
  return useQuery({
    queryKey: ['user', 'points', params?.type, params?.page ?? 0, params?.size ?? 15],
    queryFn: () => userApi.getPoints(params),
    enabled: canQueryCustomer,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const usePointHistoryQuery = (page = 0, size = 15) => {
  return useUserPointsQuery({ page, size });
};

export const useUserAddressesQuery = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const canQueryCustomer = isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;
  return useQuery({
    queryKey: ['user', 'addresses'],
    queryFn: () => userApi.getAddresses(),
    enabled: canQueryCustomer,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateAddressMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAddressRequest) => userApi.createAddress(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
      toast.success('Thêm địa chỉ giao hàng thành công');
    },
    onError: (err: any) => {
      if (err?.code === 'ADDRESS_LIMIT_EXCEEDED') {
        toast.error('Bạn chỉ có thể lưu tối đa 10 địa chỉ giao hàng');
      } else {
        toast.error(err?.message || 'Không thể thêm địa chỉ');
      }
    },
  });
};

export const useUpdateAddressMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateAddressRequest> }) =>
      userApi.updateAddress(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
      toast.success('Cập nhật địa chỉ thành công');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Không thể cập nhật địa chỉ');
    },
  });
};

export const useDeleteAddressMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userApi.deleteAddress(id),
    onSuccess: (data) => {
      queryClient.setQueryData<AddressDto[]>(['user', 'addresses'], (old) => {
        if (!old) return [];
        let updated = old.filter((addr) => addr.id !== data.deletedAddressId);
        if (data.newDefaultAddressId) {
          updated = updated.map((addr) => ({
            ...addr,
            isDefault: addr.id === data.newDefaultAddressId,
          }));
          updated.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
        }
        return updated;
      });
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
      toast.info('Đã xóa địa chỉ giao hàng');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Không thể xóa địa chỉ');
    },
  });
};

export const useSetDefaultAddressMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userApi.setDefaultAddress(id),
    onMutate: async (targetId: number) => {
      await queryClient.cancelQueries({ queryKey: ['user', 'addresses'] });
      const previousAddresses = queryClient.getQueryData<AddressDto[]>(['user', 'addresses']);

      queryClient.setQueryData<AddressDto[]>(['user', 'addresses'], (old) => {
        if (!old) return [];
        const updated = old.map((addr) => ({
          ...addr,
          isDefault: addr.id === targetId,
        }));
        return updated.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
      });

      return { previousAddresses };
    },
    onError: (_err, _targetId, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(['user', 'addresses'], context.previousAddresses);
      }
      toast.error('Không thể đặt làm địa chỉ mặc định');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
      toast.success('Đã đặt làm địa chỉ mặc định');
    },
  });
};

export const useAdminCustomersQuery = (params: { page?: number; size?: number; search?: string } = {}) => {
  return useQuery({
    queryKey: ['admin', 'customers', params],
    queryFn: () => userApi.getAdminCustomers(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useToggleCustomerLockMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userApi.toggleCustomerLock(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Cập nhật trạng thái tài khoản khách hàng thành công!');
    },
  });
};

export const useAdminStaffQuery = () => {
  return useQuery({
    queryKey: ['admin', 'staff'],
    queryFn: () => userApi.getAdminStaff(),
    staleTime: 60 * 1000,
  });
};

export const useCreateAdminStaffMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffRequest) => userApi.createAdminStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] });
      toast.success('Tạo tài khoản nhân sự thành công!');
    },
  });
};

export const useUpdateStaffRoleMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: UserRole }) => userApi.updateStaffRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'staff'] });
      toast.success('Cập nhật phân quyền nhân sự thành công!');
    },
  });
};

