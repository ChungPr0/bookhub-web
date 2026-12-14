import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { inventoryApi } from '../api/inventoryApi';
import {
  AdjustInventoryRequest,
  CreateStockReceiptRequest,
  InventoryTransactionType,
  SaveSupplierRequest,
} from '../types/inventory.types';

// SUP-01..05
export const useSuppliersQuery = (
  params: { keyword?: string; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'suppliers', params],
    queryFn: () => inventoryApi.getSuppliers(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useCreateSupplierMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveSupplierRequest) => inventoryApi.createSupplier(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      toast.success('Thêm nhà cung cấp thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể thêm nhà cung cấp.');
    },
  });
};

export const useUpdateSupplierMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SaveSupplierRequest }) =>
      inventoryApi.updateSupplier(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      toast.success('Cập nhật nhà cung cấp thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật nhà cung cấp.');
    },
  });
};

export const useDeleteSupplierMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => inventoryApi.deleteSupplier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      toast.info('Đã xóa nhà cung cấp.');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa nhà cung cấp đã có phiếu nhập.');
    },
  });
};

// STK-01..03
export const useStockReceiptsQuery = (
  params: { keyword?: string; supplierId?: number; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'stock-receipts', params],
    queryFn: () => inventoryApi.getStockReceipts(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useStockReceiptDetailQuery = (id: number | null) => {
  return useQuery({
    queryKey: ['admin', 'stock-receipts', 'detail', id],
    queryFn: () => inventoryApi.getStockReceiptDetail(id!),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
};

export const useCreateStockReceiptMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStockReceiptRequest) => inventoryApi.createStockReceipt(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'stock-receipts'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'batches'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'suppliers'] });
      toast.success(`Lập phiếu nhập kho ${res.receipt.receiptCode} thành công!`);
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể lập phiếu nhập kho.');
    },
  });
};

// STK-04
export const useBatchesQuery = (
  params: {
    bookId?: number;
    supplierId?: number;
    onlyRemaining?: boolean;
    page?: number;
    size?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'batches', params],
    queryFn: () => inventoryApi.getBatches(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

// STK-05
export const useAdjustInventoryMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdjustInventoryRequest) => inventoryApi.adjustInventory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'batches'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success('Điều chỉnh tồn kho thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể điều chỉnh tồn kho.');
    },
  });
};

// STK-06
export const useInventoryTransactionsQuery = (
  params: {
    bookId?: number;
    type?: InventoryTransactionType;
    page?: number;
    size?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'inventory', 'transactions', params],
    queryFn: () => inventoryApi.getTransactions(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
};

// STK-07
export const useLowStockBooksQuery = (
  params: { stockStatus?: 'LOW_STOCK' | 'OUT_OF_STOCK'; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'inventory', 'low-stock', params],
    queryFn: () => inventoryApi.getLowStockBooks(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};
