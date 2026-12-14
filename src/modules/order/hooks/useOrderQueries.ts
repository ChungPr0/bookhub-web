import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orderApi } from '../api/orderApi';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import {
  CalculateShippingRequest,
  CancelOrderRequest,
  CheckoutPreviewRequest,
  CreateOrderRequest,
  CustomerOrderFilterParams,
  OrderStatus,
} from '../types/order.types';

export const usePaymentMethodsQuery = () => {
  return useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => orderApi.getPaymentMethods(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useAvailableVouchersQuery = (subtotal?: number, enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const canQuery = enabled && isAuthenticated && user?.role === 'CUSTOMER';

  return useQuery({
    queryKey: ['vouchers', 'available', subtotal],
    queryFn: () => orderApi.getAvailableVouchers(subtotal),
    enabled: canQuery,
    staleTime: 60 * 1000,
  });
};

export const useCheckoutPreviewQuery = (params: CheckoutPreviewRequest, enabled = true) => {
  return useQuery({
    queryKey: ['checkout', 'preview', params],
    queryFn: () => orderApi.previewCheckout(params),
    enabled: enabled && params.bookIds.length > 0,
    staleTime: 30 * 1000,
  });
};

export const useCreateOrderMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.createOrder(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'points'] });
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        toast.success(`Đặt hàng thành công! Mã đơn: ${data.order.orderCode}`);
      }
    },
  });
};

export const useOrdersQuery = (params: CustomerOrderFilterParams = {}) => {
  return useQuery({
    queryKey: ['orders', 'list', params],
    queryFn: () => orderApi.getOrders(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useOrderStatusCountsQuery = () => {
  return useQuery({
    queryKey: ['orders', 'status-counts'],
    queryFn: () => orderApi.getOrderStatusCounts(),
    staleTime: 30 * 1000,
  });
};

export const useOrderDetailQuery = (orderCode: string) => {
  return useQuery({
    queryKey: ['orders', 'detail', orderCode],
    queryFn: () => orderApi.getOrderDetail(orderCode),
    enabled: Boolean(orderCode),
    staleTime: 30 * 1000,
  });
};

export const useCancelOrderMutation = (orderCode: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CancelOrderRequest) => orderApi.cancelOrder(orderCode, payload),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(['orders', 'detail', orderCode], updatedOrder);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'points'] });
      toast.info('Đã hủy đơn hàng thành công');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể hủy đơn hàng vào lúc này');
    },
  });
};

export const useConfirmReceivedMutation = (orderCode: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => orderApi.confirmReceived(orderCode),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(['orders', 'detail', orderCode], updatedOrder);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'points'] });
      toast.success('Xác nhận đã nhận hàng thành công! Bạn đã được cộng điểm thưởng.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xác nhận nhận hàng');
    },
  });
};

export const useRetryPaymentMutation = (orderCode: string) => {
  return useMutation({
    mutationFn: (bankCode?: string) => orderApi.recreatePaymentUrl(orderCode, bankCode),
    onSuccess: (data) => {
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      }
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể mở cổng thanh toán. Vui lòng thử lại sau.');
    },
  });
};

export const useReorderMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderCode: string) => orderApi.reorder(orderCode),
    onSuccess: (report) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      if (report.totalAdded > 0 && report.skippedItems.length === 0) {
        toast.success(`Đã thêm ${report.totalAdded} sản phẩm vào giỏ hàng`);
      } else if (report.totalAdded > 0 && report.skippedItems.length > 0) {
        toast.warning(
          `Đã thêm ${report.totalAdded} sản phẩm vào giỏ. ${report.skippedItems.length} sản phẩm bị bỏ qua do hết hàng.`
        );
      } else {
        toast.error('Tất cả sản phẩm trong đơn hàng cũ hiện đã hết hàng hoặc ngừng kinh doanh.');
      }
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể mua lại đơn hàng này');
    },
  });
};

export const useVnpayReturnQuery = (params: Record<string, string>) => {
  const hasParams = Object.keys(params).length > 0;
  return useQuery({
    queryKey: ['payments', 'vnpay-return', params],
    queryFn: () => orderApi.verifyVnpayReturn(params),
    enabled: hasParams,
    retry: false,
    staleTime: Infinity,
  });
};

export const useShippingServicesQuery = () => {
  return useQuery({
    queryKey: ['shipping', 'services'],
    queryFn: () => orderApi.getShippingServices(),
    staleTime: 15 * 60 * 1000,
  });
};

export const useCalculateShippingMutation = () => {
  return useMutation({
    mutationFn: (payload: CalculateShippingRequest) => orderApi.calculateShipping(payload),
  });
};

export const useShippingTrackingQuery = (orderCode: string) => {
  return useQuery({
    queryKey: ['shipping', 'tracking', orderCode],
    queryFn: () => orderApi.getShippingTracking(orderCode),
    enabled: Boolean(orderCode),
    staleTime: 60 * 1000,
  });
};

// ==========================================
// Admin Scaffold (Upgraded in Phase 6)
// ==========================================
export const useAdminOrdersQuery = (
  params: {
    status?: OrderStatus;
    search?: string;
    page?: number;
    size?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'orders', params],
    queryFn: () => orderApi.getAdminOrders(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useUpdateAdminOrderStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderCode, status }: { orderCode: string; status: OrderStatus }) =>
      orderApi.updateAdminOrderStatus(orderCode, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Cập nhật trạng thái đơn hàng thành công!');
    },
  });
};
