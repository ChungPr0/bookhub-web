import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminOrderApi } from '../api/adminOrderApi';
import {
  AdminBankTransferConfirmRequest,
  AdminCancelOrderRequest,
  AdminOrderFilterParams,
  AdminRefundOrderRequest,
  AdminReturnOrderRequest,
  AdminUpdateStatusRequest,
} from '../types/adminOrder.types';

export const useAdminOrderListQuery = (params: AdminOrderFilterParams = {}) => {
  return useQuery({
    queryKey: ['admin', 'orders', 'list', params],
    queryFn: () => adminOrderApi.searchOrders(params),
    staleTime: 20 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminOrderStatusCountsQuery = () => {
  return useQuery({
    queryKey: ['admin', 'orders', 'status-counts'],
    queryFn: () => adminOrderApi.getStatusCounts(),
    staleTime: 20 * 1000,
  });
};

export const useAdminOrderDetailQuery = (id: number) => {
  return useQuery({
    queryKey: ['admin', 'orders', 'detail', id],
    queryFn: () => adminOrderApi.getOrderDetail(id),
    enabled: id > 0,
    staleTime: 10 * 1000,
  });
};

export const useAdminOrderHistoryQuery = (id: number) => {
  return useQuery({
    queryKey: ['admin', 'orders', 'history', id],
    queryFn: () => adminOrderApi.getOrderHistory(id),
    enabled: id > 0,
    staleTime: 20 * 1000,
  });
};

export const useAdminUpdateOrderStatusMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminUpdateStatusRequest) => adminOrderApi.updateOrderStatus(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Cập nhật trạng thái đơn hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật trạng thái đơn hàng.');
    },
  });
};

export const useAdminCancelOrderMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminCancelOrderRequest) => adminOrderApi.cancelOrder(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.info('Đã hủy đơn hàng thành công.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể hủy đơn hàng.');
    },
  });
};

export const useAdminConfirmPaymentMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminBankTransferConfirmRequest) =>
      adminOrderApi.confirmBankTransfer(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Xác nhận đã nhận tiền chuyển khoản thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xác nhận thanh toán.');
    },
  });
};

export const useAdminReturnOrderMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminReturnOrderRequest) => adminOrderApi.returnOrder(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Tiếp nhận hoàn trả đơn hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xử lý hoàn trả đơn hàng.');
    },
  });
};

export const useAdminRefundOrderMutation = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminRefundOrderRequest) => adminOrderApi.refundOrder(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Ghi nhận hoàn tiền cho khách hàng thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể ghi nhận hoàn tiền.');
    },
  });
};

// ADM-CRT-01..02
export const useAdminCartsQuery = (
  params: { keyword?: string; hasItems?: boolean; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'carts', params],
    queryFn: () => adminOrderApi.searchCarts(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAdminCartDetailQuery = (cartId: number | null) => {
  return useQuery({
    queryKey: ['admin', 'carts', 'detail', cartId],
    queryFn: () => adminOrderApi.getCartDetail(cartId!),
    enabled: Boolean(cartId),
    staleTime: 15 * 1000,
  });
};
