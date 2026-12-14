import { UserRole } from '@/modules/auth/store/useAuthStore';
import { PageResponse } from '@/core/types/api.types';

export type MembershipTier = 'BRONZE' | 'SILVER' | 'GOLD';

export interface TierProgressDto {
  currentTier: MembershipTier | string;
  nextTier?: MembershipTier | string | null;
  nextTierThreshold?: number;
  amountToNextTier?: number;
  progressPercent: number;
}

export interface UserProfileDto {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  birthday?: string | null;
  /** Compatibility alias for birthday */
  dateOfBirth?: string | null;
  avatarUrl?: string | null;
  tier: MembershipTier;
  /** Compatibility alias for tier */
  membershipTier?: MembershipTier;
  rewardPoints: number;
  /** Compatibility alias for rewardPoints */
  currentPoints?: number;
  totalSpent: number;
  tierProgress: TierProgressDto;
  /** Compatibility alias for tierProgress.progressPercent */
  tierProgressPercent?: number;
  /** Compatibility alias for tierProgress.amountToNextTier */
  pointsToNextTier?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  email?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  birthday?: string | null;
  /** Compatibility alias */
  dateOfBirth?: string | null;
  avatarUrl?: string | null;
}

export interface AddressDto {
  id: number;
  receiverName: string;
  /** Compatibility alias */
  recipientName?: string;
  receiverPhone: string;
  /** Compatibility alias */
  phone?: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
  fullAddress?: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAddressRequest {
  receiverName: string;
  receiverPhone: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
  isDefault?: boolean;
  /** Compatibility aliases */
  recipientName?: string;
  phone?: string;
}

export interface DeleteAddressResponse {
  deletedAddressId: number;
  newDefaultAddressId: number | null;
}

export type PointTransactionType = 'EARN' | 'REDEEM' | 'REFUND' | 'REVOKE' | 'ADJUST';

export interface PointTransactionDto {
  id: number;
  type: PointTransactionType;
  points: number;
  /** Compatibility alias */
  amount?: number;
  balanceAfter: number;
  orderId?: number | null;
  orderCode?: string | null;
  note?: string;
  /** Compatibility alias */
  description?: string;
  createdAt: string;
}

export interface PointsSummaryDto {
  rewardPoints: number;
  pointValueVnd: number;
  equivalentValueVnd: number;
  tier: MembershipTier | string;
  tierMultiplier: number;
  totalSpent: number;
  tierProgress: TierProgressDto;
}

export interface PointsDataResponse {
  summary: PointsSummaryDto;
  history: PageResponse<PointTransactionDto>;
}

export interface AdminCustomerDto {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
  membershipTier: string;
  totalOrders: number;
  totalSpent: number;
  isLocked: boolean;
  createdAt: string;
}

export interface AdminStaffDto {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface CreateStaffRequest {
  fullName: string;
  phone: string;
  password: string;
  role: UserRole;
}


