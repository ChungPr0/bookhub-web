export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentMethodCode = 'COD' | 'BANK_TRANSFER' | 'VNPAY';
export type PaymentMethod = PaymentMethodCode;

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUND_PENDING' | 'REFUNDED' | 'FAILED';

export type OrderAction = 'CANCEL' | 'PAY' | 'CONFIRM_RECEIVED' | 'REORDER' | 'REVIEW';

export type VoucherDiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT';
export type VoucherState = 'UPCOMING' | 'ACTIVE' | 'EXPIRED' | 'EXHAUSTED' | 'DISABLED';

// ==========================================
// 1. PAYMENT METHODS (CHK-01)
// ==========================================
export interface BankInfoDto {
  bankName: string;
  accountNumber: string;
  accountName: string;
  transferContentTemplate?: string | null;
}

export interface PaymentMethodDto {
  id: number;
  code: PaymentMethodCode;
  name: string;
  description?: string | null;
  isActive: boolean;
  sortOrder: number;
  bankInfo?: BankInfoDto | null;
}

// ==========================================
// 2. VOUCHERS (CHK-02)
// ==========================================
export interface VoucherDto {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  discountType: VoucherDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount: number;
  usageLimit?: number | null;
  usageLimitPerCustomer: number;
  usedCount: number;
  startDate: string;
  expirationDate: string;
  status: 'ACTIVE' | 'INACTIVE';
  state?: VoucherState;
  version?: number;
  estimatedDiscount?: number;
}

export interface UnusableVoucherDto {
  voucher: VoucherDto;
  reasonCode: string;
  reasonMessage: string;
}

export interface AvailableVouchersResponse {
  usable: VoucherDto[];
  unusable: UnusableVoucherDto[];
}

// ==========================================
// 3. CHECKOUT PREVIEW & CREATE ORDER (CHK-03, CHK-04)
// ==========================================
export interface CheckoutPreviewRequest {
  bookIds: number[];
  voucherCode?: string | null;
  pointsToUse?: number;
  addressId?: number;
}

export interface CheckoutItemDto {
  bookId: number;
  title: string;
  slug?: string | null;
  thumbnailUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderPricingDto {
  subtotal: number;
  voucherCode?: string | null;
  voucherDiscount: number;
  pointsUsed: number;
  pointsDiscount: number;
  shippingFee: number;
  freeShippingThreshold?: number | null;
  amountToFreeShipping?: number | null;
  finalAmount: number;
}

export interface PointsPreviewDto {
  available: number;
  maxRedeemable: number;
  pointValue: number;
  estimatedEarn: number;
}

export interface VoucherResultDto {
  applied: boolean;
  code?: string | null;
  errorCode?: string | null;
  errorMessage?: string | null;
}

export interface CheckoutPreviewResponse {
  items: CheckoutItemDto[];
  pricing: OrderPricingDto;
  points: PointsPreviewDto;
  voucherResult?: VoucherResultDto | null;
  warnings: string[];
}

export interface ShippingAddressPayload {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
}

export interface CreateOrderRequest {
  bookIds: number[];
  addressId?: number;
  shippingAddress?: ShippingAddressPayload;
  paymentMethod: PaymentMethodCode;
  voucherCode?: string | null;
  pointsToUse?: number;
  note?: string;
  expectedFinalAmount: number;
}

export interface BankTransferInstructionDto {
  bankName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrCodeUrl?: string | null;
}

export interface CreateOrderResponse {
  order: OrderDetailDto;
  paymentUrl?: string | null;
  bankTransferInstruction?: BankTransferInstructionDto | null;
}

// ==========================================
// 4. CUSTOMER ORDERS (ORD-01 .. ORD-06)
// ==========================================
export interface OrderFirstItemDto {
  bookId: number;
  title: string;
  thumbnailUrl?: string | null;
}

export interface OrderSummaryDto {
  id: number;
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodCode;
  itemCount: number;
  totalQuantity: number;
  firstItem?: OrderFirstItemDto | null;
  finalAmount: number;
  createdAt: string;
}

export interface OrderStatusCountResponse {
  ALL: number;
  PENDING: number;
  CONFIRMED: number;
  SHIPPING: number;
  COMPLETED: number;
  CANCELLED: number;
  RETURNED: number;
}

export interface OrderReceiverDto {
  name: string;
  phone: string;
  address: string;
}

export interface OrderItemDto {
  id: number;
  bookId: number;
  slug?: string | null;
  title: string;
  isbn?: string | null;
  thumbnailUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderTimelineEventDto {
  id: number;
  fromStatus?: OrderStatus | null;
  toStatus: OrderStatus;
  note?: string | null;
  timestamp: string;
  actorType?: string | null;
}

export interface OrderDetailDto {
  id: number;
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethodDto | null;
  paymentExpiresAt?: string | null;
  receiver: OrderReceiverDto;
  items: OrderItemDto[];
  pricing: OrderPricingDto;
  allowedActions: OrderAction[];
  timeline: OrderTimelineEventDto[];
  note?: string | null;
  cancelReason?: string | null;
  createdAt: string;
  confirmedAt?: string | null;
  shippedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
}

export interface CustomerOrderFilterParams {
  status?: OrderStatus;
  keyword?: string;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  size?: number;
}

export interface CancelOrderRequest {
  reason: string;
  reasonNote?: string;
}

export interface ReorderItemDto {
  bookId: number;
  title: string;
  quantity: number;
  reason?: string | null;
}

export interface ReorderReportResponse {
  addedItems: ReorderItemDto[];
  skippedItems: ReorderItemDto[];
  totalAdded: number;
}

// ==========================================
// 5. VNPAY PAYMENTS (PAY-01, PAY-03)
// ==========================================
export interface RecreatePaymentUrlResponse {
  paymentUrl: string;
  transactionRef: string;
  amount: number;
  expiresAt?: string | null;
}

export interface VnpayReturnResponse {
  orderCode: string;
  paymentResult: 'SUCCESS' | 'FAILED';
  paymentStatus: PaymentStatus;
  message: string;
  vnpResponseCode?: string | null;
}

// ==========================================
// 6. SHIPPING (SHP-01 .. SHP-03)
// ==========================================
export interface ShippingServiceDto {
  code: string;
  name: string;
  description?: string | null;
  baseFee: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  supportedRegions?: string[];
}

export interface CalculateShippingRequest {
  addressId?: number;
  shippingAddress?: ShippingAddressPayload;
  items: Array<{ bookId: number; quantity: number }>;
  voucherCode?: string | null;
}

export interface ShippingCalculateResponse {
  packageInfo: {
    totalItems: number;
    totalWeightGram: number;
    region: string;
    isFreeShippingEligible: boolean;
    amountToFreeShipping: number;
  };
  services: Array<{
    code: string;
    name: string;
    baseFee: number;
    overweightFee: number;
    discountFee: number;
    finalFee: number;
    estimatedDaysMin: number;
    estimatedDaysMax: number;
  }>;
}

export interface ShippingMilestoneDto {
  status: string;
  title: string;
  description?: string | null;
  location?: string | null;
  timestamp: string;
}

export interface ShippingTrackingResponse {
  orderCode: string;
  currentStatus: string;
  carrier: string;
  trackingNumber?: string | null;
  events: ShippingMilestoneDto[];
}

// ==========================================
// 7. ADMIN ORDER SCAFFOLD (Upgraded in Phase 6)
// ==========================================
export interface AdminOrderDto {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodCode;
  finalAmount: number;
  createdAt: string;
}
