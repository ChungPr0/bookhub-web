import {
  OrderItemDto,
  OrderPricingDto,
  OrderReceiverDto,
  OrderStatus,
  OrderStatusCountResponse,
  PaymentMethodCode,
  PaymentMethodDto,
  PaymentStatus,
} from './order.types';

export type OrderCancelReason =
  | 'OUT_OF_STOCK'
  | 'CUSTOMER_REQUEST'
  | 'UNREACHABLE_CUSTOMER'
  | 'DELIVERY_FAILED'
  | 'SUSPECTED_FRAUD'
  | 'OTHER';

export interface OrderCustomerInfoDto {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
  tier?: string | null;
}

export interface AdminOrderSummaryDto {
  id: number;
  orderCode: string;
  customer?: OrderCustomerInfoDto | null;
  receiverName: string;
  receiverPhone: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodCode;
  paymentExpiresAt?: string | null;
  itemCount: number;
  totalQuantity: number;
  finalAmount: number;
  createdAt: string;
}

export interface AdminOrderStatusCountDto extends OrderStatusCountResponse {
  needsAttention?: {
    unpaidBankTransfer: number;
    refundPending: number;
  } | null;
}

export interface AdminOrderItemDto extends OrderItemDto {
  costAmount?: number | null;
  grossProfit?: number | null;
}

export interface AdminOrderPricingDto extends OrderPricingDto {
  totalCost?: number | null;
  grossProfit?: number | null;
  estimatedGrossProfit?: number | null;
  grossMarginPercent?: number | null;
}

export interface AdminPaymentRecordDto {
  id: number;
  method?: PaymentMethodCode;
  paymentMethod?: PaymentMethodCode;
  amount: number;
  status: string;
  transactionRef?: string | null;
  providerTransactionNo?: string | null;
  bankCode?: string | null;
  paidAt?: string | null;
  createdAt?: string | null;
}

export interface AdminOrderDetailDto {
  id: number;
  orderCode: string;
  version: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethodDto | null;
  customer?: OrderCustomerInfoDto | null;
  receiver: OrderReceiverDto;
  note?: string | null;
  items: AdminOrderItemDto[];
  pricing: AdminOrderPricingDto;
  payments: AdminPaymentRecordDto[];
  allowedActions: string[];
  createdAt: string;
  confirmedAt?: string | null;
  shippedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
}

export interface AdminOrderHistoryActorDto {
  id: number;
  fullName: string;
  role?: string | null;
}

export interface AdminOrderHistoryDto {
  id: number;
  fromStatus?: OrderStatus | null;
  toStatus: OrderStatus;
  note?: string | null;
  changedBy?: string | AdminOrderHistoryActorDto | null;
  changedByName?: string | null;
  actorType?: string | null;
  createdAt: string;
}

export interface AdminOrderFilterParams {
  keyword?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethodCode;
  page?: number;
  size?: number;
}

export interface AdminUpdateStatusRequest {
  status: OrderStatus;
  note?: string;
  version: number;
}

export interface AdminCancelOrderRequest {
  reason: OrderCancelReason;
  note?: string;
  version: number;
}

export interface AdminBankTransferConfirmRequest {
  amountReceived: number;
  bankTransactionRef: string;
  note?: string;
}

export interface AdminReturnOrderRequest {
  reason: string;
  restock: boolean;
  version: number;
}

export interface AdminRefundOrderRequest {
  refundAmount: number;
  refundMethod: string;
  refundTransactionRef: string;
  note?: string;
}

// ==========================================
// ADMIN CARTS (ADM-CRT-01 .. ADM-CRT-02)
// ==========================================
export interface AdminCartSummaryDto {
  cartId: number;
  customerId: number;
  customerName: string;
  customerPhone: string;
  itemCount: number;
  totalQuantity: number;
  subtotal: number;
  updatedAt: string;
}
