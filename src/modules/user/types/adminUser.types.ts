import { UserRole } from '@/modules/auth/store/useAuthStore';
import {
  AddressDto,
  MembershipTier,
  PointTransactionDto,
  TierProgressDto,
} from './user.types';
import { OrderStatus } from '@/modules/order/types/order.types';

export type CustomerTier = MembershipTier;
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type AccountStatus = 'ACTIVE' | 'LOCKED' | 'UNVERIFIED';

// ==========================================
// 1. ADMIN CUSTOMERS (ACU-01 .. ACU-07)
// ==========================================
export interface AdminCustomerSummaryDto {
  id: number;
  accountId: number;
  fullName: string;
  phone: string;
  email?: string | null;
  avatarUrl?: string | null;
  tier: CustomerTier;
  rewardPoints: number;
  totalSpent: number;
  orderCount: number;
  status: AccountStatus;
  createdAt: string;
}

export interface CustomerOrderStatsDto {
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  returnedOrders?: number;
  totalSpent?: number;
}

export interface AdminCustomerDetailDto extends AdminCustomerSummaryDto {
  gender?: Gender | null;
  birthday?: string | null;
  addresses: AddressDto[];
  orderStats?: CustomerOrderStatsDto | null;
  tierProgress?: TierProgressDto | null;
}

export interface AdminCustomerOrderDto {
  id: number;
  orderCode: string;
  status: OrderStatus;
  paymentStatus?: string;
  finalAmount: number;
  itemCount?: number;
  createdAt: string;
}

export interface AdminCustomerFilterParams {
  keyword?: string;
  tier?: CustomerTier;
  status?: AccountStatus;
  page?: number;
  size?: number;
}

export interface AdminUpdateCustomerRequest {
  fullName: string;
  email?: string;
  gender?: Gender;
  birthday?: string;
}

export interface AdminUpdateStatusRequest {
  status: 'ACTIVE' | 'LOCKED';
  reason?: string;
}

export interface AdminAdjustPointsRequest {
  points: number;
  reason: string;
}

export type AdminPointTransactionDto = PointTransactionDto;

// ==========================================
// 2. ADMIN STAFFS (AST-01 .. AST-07)
// ==========================================
export type StaffRole = Extract<UserRole, 'ADMIN' | 'MANAGER' | 'STAFF'>;

export interface AdminStaffDto {
  id: number;
  accountId: number;
  fullName: string;
  phone: string;
  email?: string | null;
  avatarUrl?: string | null;
  role: StaffRole;
  status: AccountStatus;
  lastLoginAt?: string | null;
  createdBy?: number | null;
  createdAt: string;
}

export interface AdminStaffFilterParams {
  keyword?: string;
  role?: StaffRole;
  status?: AccountStatus;
  page?: number;
  size?: number;
}

export interface CreateStaffRequest {
  phone: string;
  fullName: string;
  email?: string;
  role: StaffRole;
}

export interface CreateStaffResponse {
  id: number;
  phone: string;
  fullName: string;
  role: StaffRole;
  status: AccountStatus;
  temporaryPassword: string;
}

export interface UpdateStaffRequest {
  fullName: string;
  email?: string;
}

export interface ResetStaffPasswordResponse {
  phone: string;
  temporaryPassword: string;
}
