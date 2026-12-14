import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AddressDto,
  AdminCustomerDto,
  AdminStaffDto,
  CreateAddressRequest,
  CreateStaffRequest,
  DeleteAddressResponse,
  PointTransactionDto,
  PointsDataResponse,
  UpdateProfileRequest,
  UserProfileDto,
} from '../types/user.types';
import { UserRole } from '@/modules/auth/store/useAuthStore';

const normalizeUserProfile = (data: UserProfileDto): UserProfileDto => {
  if (!data) return data;
  if (!data.tier && data.membershipTier) data.tier = data.membershipTier;
  if (!data.membershipTier && data.tier) data.membershipTier = data.tier;
  if (data.rewardPoints === undefined && data.currentPoints !== undefined) {
    data.rewardPoints = data.currentPoints;
  }
  if (data.currentPoints === undefined && data.rewardPoints !== undefined) {
    data.currentPoints = data.rewardPoints;
  }
  if (!data.birthday && data.dateOfBirth) data.birthday = data.dateOfBirth;
  if (!data.dateOfBirth && data.birthday) data.dateOfBirth = data.birthday;
  if (data.tierProgress) {
    data.tierProgressPercent = data.tierProgress.progressPercent;
    data.pointsToNextTier = data.tierProgress.amountToNextTier;
  }
  return data;
};

export const userApi = {
  // PRF-01: Xem hồ sơ cá nhân
  getProfile: async (): Promise<UserProfileDto> => {
    const res = await axiosClient.get<UserProfileDto>('/me/profile');
    return normalizeUserProfile(res.data);
  },

  // PRF-02: Cập nhật hồ sơ cá nhân
  updateProfile: async (payload: UpdateProfileRequest): Promise<UserProfileDto> => {
    const res = await axiosClient.put<UserProfileDto>('/me/profile', {
      fullName: payload.fullName,
      email: payload.email || null,
      gender: payload.gender || 'OTHER',
      birthday: payload.birthday || payload.dateOfBirth || null,
      avatarUrl: payload.avatarUrl !== undefined ? payload.avatarUrl : null,
    });
    return normalizeUserProfile(res.data);
  },

  // PRF-03: Lấy điểm thưởng & Lịch sử biến động điểm
  getPoints: async (params?: { type?: string; page?: number; size?: number }): Promise<PointsDataResponse> => {
    const res = await axiosClient.get<any>('/me/points', {
      params: {
        type: params?.type || undefined,
        page: params?.page ?? 0,
        size: params?.size ?? 15,
      },
    });

    const rawData = res.data;
    // If response matches PointsDataResponse structure
    if (rawData?.summary && rawData?.history) {
      return rawData as PointsDataResponse;
    }

    // Fallback if backend returns PageResponse directly
    if (rawData?.items) {
      return {
        summary: {
          rewardPoints: 0,
          pointValueVnd: 100,
          equivalentValueVnd: 0,
          tier: 'BRONZE',
          tierMultiplier: 1.0,
          totalSpent: 0,
          tierProgress: {
            currentTier: 'BRONZE',
            progressPercent: 0,
          },
        },
        history: rawData as PageResponse<PointTransactionDto>,
      };
    }

    return rawData;
  },

  // Alias for backward compatibility
  getPointHistory: async (page = 0, size = 15): Promise<PageResponse<PointTransactionDto>> => {
    const pointsData = await userApi.getPoints({ page, size });
    return pointsData.history;
  },

  // ADR-01: Lấy danh sách địa chỉ giao hàng
  getAddresses: async (): Promise<AddressDto[]> => {
    const res = await axiosClient.get<AddressDto[]>('/me/addresses');
    const items = res.data || [];
    return items.map((addr) => ({
      ...addr,
      recipientName: addr.recipientName || addr.receiverName,
      receiverName: addr.receiverName || addr.recipientName || '',
      phone: addr.phone || addr.receiverPhone,
      receiverPhone: addr.receiverPhone || addr.phone || '',
    }));
  },

  // ADR-02: Lấy chi tiết một địa chỉ
  getAddressById: async (id: number): Promise<AddressDto> => {
    const res = await axiosClient.get<AddressDto>(`/me/addresses/${id}`);
    const addr = res.data;
    return {
      ...addr,
      recipientName: addr.recipientName || addr.receiverName,
      receiverName: addr.receiverName || addr.recipientName || '',
      phone: addr.phone || addr.receiverPhone,
      receiverPhone: addr.receiverPhone || addr.phone || '',
    };
  },

  // ADR-03: Thêm mới địa chỉ giao hàng
  createAddress: async (payload: CreateAddressRequest): Promise<AddressDto> => {
    const res = await axiosClient.post<AddressDto>('/me/addresses', {
      receiverName: payload.receiverName || payload.recipientName,
      receiverPhone: payload.receiverPhone || payload.phone,
      province: payload.province,
      district: payload.district,
      ward: payload.ward,
      detailAddress: payload.detailAddress,
      isDefault: Boolean(payload.isDefault),
    });
    return res.data;
  },

  // ADR-04: Cập nhật địa chỉ giao hàng
  updateAddress: async (id: number, payload: Partial<CreateAddressRequest>): Promise<AddressDto> => {
    const res = await axiosClient.put<AddressDto>(`/me/addresses/${id}`, {
      receiverName: payload.receiverName || payload.recipientName,
      receiverPhone: payload.receiverPhone || payload.phone,
      province: payload.province,
      district: payload.district,
      ward: payload.ward,
      detailAddress: payload.detailAddress,
      isDefault: payload.isDefault !== undefined ? payload.isDefault : false,
    });
    return res.data;
  },

  // ADR-05: Xóa địa chỉ giao hàng
  deleteAddress: async (id: number): Promise<DeleteAddressResponse> => {
    const res = await axiosClient.delete<DeleteAddressResponse>(`/me/addresses/${id}`);
    return res.data;
  },

  // ADR-06: Thiết lập địa chỉ mặc định nhanh
  setDefaultAddress: async (id: number): Promise<{ id: number; isDefault: boolean }> => {
    const res = await axiosClient.patch<{ id: number; isDefault: boolean }>(`/me/addresses/${id}/default`);
    return res.data;
  },

  // MED-01: Tải lên hình ảnh đơn lẻ (Thư mục AVATARS)
  uploadAvatar: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'AVATARS');
    const res = await axiosClient.post<{ url: string; thumbnailUrl?: string }>(
      '/media/upload/single',
      formData
    );
    return res.data.url;
  },

  // Admin APIs
  getAdminCustomers: async (params: { page?: number; size?: number; search?: string } = {}): Promise<PageResponse<AdminCustomerDto>> => {
    const res = await axiosClient.get<PageResponse<AdminCustomerDto>>('/admin/customers', {
      params,
    });
    return res.data;
  },

  toggleCustomerLock: async (id: number): Promise<void> => {
    await axiosClient.patch<null>(`/admin/customers/${id}/status`);
  },

  getAdminStaff: async (): Promise<AdminStaffDto[]> => {
    const res = await axiosClient.get<AdminStaffDto[]>('/admin/staff');
    return res.data;
  },

  createAdminStaff: async (payload: CreateStaffRequest): Promise<AdminStaffDto> => {
    const res = await axiosClient.post<AdminStaffDto>('/admin/staff', payload);
    return res.data;
  },

  updateStaffRole: async (id: number, role: UserRole): Promise<void> => {
    await axiosClient.patch<null>(`/admin/staff/${id}/role`, { role });
  },
};


