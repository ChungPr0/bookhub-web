import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AdminOrderDto,
  AvailableVouchersResponse,
  CalculateShippingRequest,
  CancelOrderRequest,
  CheckoutPreviewRequest,
  CheckoutPreviewResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  CustomerOrderFilterParams,
  OrderDetailDto,
  OrderStatus,
  OrderStatusCountResponse,
  OrderSummaryDto,
  PaymentMethodDto,
  RecreatePaymentUrlResponse,
  ReorderReportResponse,
  ShippingCalculateResponse,
  ShippingServiceDto,
  ShippingTrackingResponse,
  VnpayReturnResponse,
} from '../types/order.types';

export const orderApi = {
  // CHK-01: Lấy danh sách phương thức thanh toán khả dụng
  getPaymentMethods: async (): Promise<PaymentMethodDto[]> => {
    const res = await axiosClient.get<PaymentMethodDto[]>('/payment-methods');
    return res.data || [];
  },

  // CHK-02: Lấy danh sách voucher khả dụng theo tổng tiền hàng
  getAvailableVouchers: async (subtotal?: number): Promise<AvailableVouchersResponse> => {
    const res = await axiosClient.get<AvailableVouchersResponse>('/me/vouchers/available', {
      params: subtotal !== undefined ? { subtotal } : undefined,
    });
    return res.data || { usable: [], unusable: [] };
  },

  // CHK-03: Xem trước bảng tính tiền đơn hàng
  previewCheckout: async (payload: CheckoutPreviewRequest): Promise<CheckoutPreviewResponse> => {
    const res = await axiosClient.post<CheckoutPreviewResponse>('/me/checkout/preview', payload);
    return res.data;
  },

  // CHK-04: Tạo đơn hàng mới (bắt buộc Idempotency-Key)
  createOrder: async (payload: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const res = await axiosClient.post<CreateOrderResponse>('/me/orders', payload, {
      headers: {
        'Idempotency-Key': crypto.randomUUID(),
      },
    });
    return res.data;
  },

  // ORD-01: Danh sách đơn hàng cá nhân
  getOrders: async (
    params: CustomerOrderFilterParams = {}
  ): Promise<PageResponse<OrderSummaryDto>> => {
    const res = await axiosClient.get<PageResponse<OrderSummaryDto>>('/me/orders', {
      params: {
        status: params.status || undefined,
        keyword: params.keyword || undefined,
        createdFrom: params.createdFrom || undefined,
        createdTo: params.createdTo || undefined,
        page: params.page ?? 0,
        size: params.size ?? 15,
      },
    });
    return res.data;
  },

  // ORD-02: Số lượng đơn hàng theo từng trạng thái
  getOrderStatusCounts: async (): Promise<OrderStatusCountResponse> => {
    const res = await axiosClient.get<OrderStatusCountResponse>('/me/orders/status-counts');
    return res.data;
  },

  // ORD-03: Chi tiết đơn hàng cá nhân
  getOrderDetail: async (orderCode: string): Promise<OrderDetailDto> => {
    const res = await axiosClient.get<OrderDetailDto>(`/me/orders/${encodeURIComponent(orderCode)}`);
    return res.data;
  },

  // ORD-04: Khách hàng tự hủy đơn
  cancelOrder: async (
    orderCode: string,
    payload: CancelOrderRequest
  ): Promise<OrderDetailDto> => {
    const res = await axiosClient.post<OrderDetailDto>(
      `/me/orders/${encodeURIComponent(orderCode)}/cancel`,
      payload
    );
    return res.data;
  },

  // ORD-05: Xác nhận đã nhận hàng
  confirmReceived: async (orderCode: string): Promise<OrderDetailDto> => {
    const res = await axiosClient.post<OrderDetailDto>(
      `/me/orders/${encodeURIComponent(orderCode)}/confirm-received`
    );
    return res.data;
  },

  // ORD-06: Mua lại đơn hàng cũ
  reorder: async (orderCode: string): Promise<ReorderReportResponse> => {
    const res = await axiosClient.post<ReorderReportResponse>(
      `/me/orders/${encodeURIComponent(orderCode)}/reorder`
    );
    return res.data;
  },

  // PAY-01: Tạo lại đường dẫn thanh toán VNPAY
  recreatePaymentUrl: async (
    orderCode: string,
    bankCode?: string
  ): Promise<RecreatePaymentUrlResponse> => {
    const res = await axiosClient.post<RecreatePaymentUrlResponse>(
      `/me/orders/${encodeURIComponent(orderCode)}/payments`,
      bankCode ? { bankCode } : {},
      {
        headers: {
          'Idempotency-Key': crypto.randomUUID(),
        },
      }
    );
    return res.data;
  },

  // PAY-03: Xác thực kết quả Return URL từ VNPAY phía Backend
  verifyVnpayReturn: async (params: Record<string, string>): Promise<VnpayReturnResponse> => {
    const res = await axiosClient.get<VnpayReturnResponse>('/payments/vnpay/return', {
      params,
    });
    return res.data;
  },

  // SHP-01: Danh sách các gói giao hàng
  getShippingServices: async (): Promise<ShippingServiceDto[]> => {
    const res = await axiosClient.get<ShippingServiceDto[]>('/shipping/services');
    return res.data || [];
  },

  // SHP-02: Tính phí vận chuyển & ước tính ngày giao
  calculateShipping: async (
    payload: CalculateShippingRequest
  ): Promise<ShippingCalculateResponse> => {
    const res = await axiosClient.post<ShippingCalculateResponse>('/shipping/calculate', payload);
    return res.data;
  },

  // SHP-03: Tra cứu hành trình bưu kiện đơn hàng
  getShippingTracking: async (orderCode: string): Promise<ShippingTrackingResponse> => {
    const res = await axiosClient.get<ShippingTrackingResponse>(
      `/shipping/tracking/${encodeURIComponent(orderCode)}`
    );
    return res.data;
  },

  // ==========================================
  // Admin Scaffold (Upgraded in Phase 6)
  // ==========================================
  getAdminOrders: async (
    params: {
      status?: OrderStatus;
      search?: string;
      page?: number;
      size?: number;
    } = {}
  ): Promise<PageResponse<AdminOrderDto>> => {
    const res = await axiosClient.get<PageResponse<AdminOrderDto>>('/admin/orders', {
      params,
    });
    return res.data;
  },

  updateAdminOrderStatus: async (orderCode: string, status: OrderStatus): Promise<void> => {
    await axiosClient.patch<null>(`/admin/orders/${orderCode}/status`, { status });
  },
};
