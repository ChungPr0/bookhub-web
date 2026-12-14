import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AdjustInventoryRequest,
  BatchDto,
  CreateStockReceiptRequest,
  CreateStockReceiptResponse,
  InventoryTransactionPageDto,
  InventoryTransactionType,
  LowStockPageDto,
  SaveSupplierRequest,
  StockReceiptDetailDto,
  StockReceiptSummaryDto,
  SupplierDto,
} from '../types/inventory.types';

export const inventoryApi = {
  // SUP-01..05: Suppliers
  getSuppliers: async (
    params: { keyword?: string; page?: number; size?: number } = {}
  ): Promise<PageResponse<SupplierDto>> => {
    const res = await axiosClient.get<PageResponse<SupplierDto>>('/admin/suppliers', { params });
    return res.data;
  },

  getSupplierDetail: async (id: number): Promise<SupplierDto> => {
    const res = await axiosClient.get<SupplierDto>(`/admin/suppliers/${id}`);
    return res.data;
  },

  createSupplier: async (payload: SaveSupplierRequest): Promise<SupplierDto> => {
    const res = await axiosClient.post<SupplierDto>('/admin/suppliers', payload);
    return res.data;
  },

  updateSupplier: async (id: number, payload: SaveSupplierRequest): Promise<SupplierDto> => {
    const res = await axiosClient.put<SupplierDto>(`/admin/suppliers/${id}`, payload);
    return res.data;
  },

  deleteSupplier: async (id: number): Promise<void> => {
    await axiosClient.delete<null>(`/admin/suppliers/${id}`);
  },

  // STK-01..03: Stock Receipts
  createStockReceipt: async (
    payload: CreateStockReceiptRequest,
    idempotencyKey?: string
  ): Promise<CreateStockReceiptResponse> => {
    const res = await axiosClient.post<CreateStockReceiptResponse>(
      '/admin/stock-receipts',
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey || crypto.randomUUID(),
        },
      }
    );
    return res.data;
  },

  getStockReceipts: async (
    params: { keyword?: string; supplierId?: number; page?: number; size?: number } = {}
  ): Promise<PageResponse<StockReceiptSummaryDto>> => {
    const res = await axiosClient.get<PageResponse<StockReceiptSummaryDto>>(
      '/admin/stock-receipts',
      { params }
    );
    return res.data;
  },

  getStockReceiptDetail: async (id: number): Promise<StockReceiptDetailDto> => {
    const res = await axiosClient.get<StockReceiptDetailDto>(`/admin/stock-receipts/${id}`);
    return res.data;
  },

  // STK-04: FIFO Batches
  getBatches: async (
    params: {
      bookId?: number;
      supplierId?: number;
      onlyRemaining?: boolean;
      page?: number;
      size?: number;
    } = {}
  ): Promise<PageResponse<BatchDto>> => {
    const res = await axiosClient.get<PageResponse<BatchDto>>('/admin/batches', { params });
    return res.data;
  },

  // STK-05: Inventory Adjustments
  adjustInventory: async (
    payload: AdjustInventoryRequest,
    idempotencyKey?: string
  ): Promise<unknown> => {
    const res = await axiosClient.post<unknown>('/admin/inventory/adjustments', payload, {
      headers: {
        'Idempotency-Key': idempotencyKey || crypto.randomUUID(),
      },
    });
    return res.data;
  },

  // STK-06: Inventory Transactions (Thẻ kho)
  getTransactions: async (
    params: {
      bookId?: number;
      type?: InventoryTransactionType;
      page?: number;
      size?: number;
    } = {}
  ): Promise<InventoryTransactionPageDto> => {
    const res = await axiosClient.get<InventoryTransactionPageDto>(
      '/admin/inventory/transactions',
      { params }
    );
    return res.data;
  },

  // STK-07: Low Stock Alerts
  getLowStockBooks: async (
    params: { stockStatus?: 'LOW_STOCK' | 'OUT_OF_STOCK'; page?: number; size?: number } = {}
  ): Promise<LowStockPageDto> => {
    const res = await axiosClient.get<LowStockPageDto>('/admin/inventory/low-stock', { params });
    return res.data;
  },
};
