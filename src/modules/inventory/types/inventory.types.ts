import { PageMetadata } from '@/core/types/api.types';

export type InventoryTransactionType =
  | 'IMPORT'
  | 'SALE'
  | 'ORDER_CANCEL'
  | 'ORDER_RETURN'
  | 'ADJUST_IN'
  | 'ADJUST_OUT';

export type AdjustmentType = 'ADJUST_IN' | 'ADJUST_OUT';
export type AdjustmentReason = 'DAMAGED' | 'LOST' | 'STOCKTAKE' | 'FOUND' | 'OTHER';

export interface SimpleBookDto {
  id: number;
  title: string;
  isbn?: string | null;
  thumbnailUrl?: string | null;
}

export interface SimpleSupplierDto {
  id: number;
  name: string;
}

export interface SimpleUserDto {
  id: number;
  fullName: string;
}

export interface SimpleReferenceDto {
  type?: string | null;
  id?: number | null;
  code?: string | null;
}

// ==========================================
// 1. SUPPLIERS (SUP-01 .. SUP-05)
// ==========================================
export interface SupplierDto {
  id: number;
  name: string;
  contactName?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  taxCode?: string | null;
  receiptCount: number;
  totalImportCost: number;
  createdAt: string;
  updatedAt?: string | null;
}

export interface SaveSupplierRequest {
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxCode?: string;
}

// ==========================================
// 2. STOCK RECEIPTS (STK-01 .. STK-03)
// ==========================================
export interface StockReceiptItemRequest {
  bookId: number;
  quantity: number;
  importPrice: number;
}

export interface CreateStockReceiptRequest {
  supplierId: number;
  note?: string;
  importDate: string; // YYYY-MM-DD
  items: StockReceiptItemRequest[];
}

export interface StockReceiptItemDto {
  batchId?: number;
  batchCode: string;
  book: SimpleBookDto;
  quantity: number;
  importPrice: number;
  lineTotal: number;
}

export interface StockReceiptSummaryDto {
  id: number;
  receiptCode: string;
  supplier: SimpleSupplierDto;
  note?: string | null;
  importDate: string;
  totalQuantity: number;
  totalCost: number;
  createdBy?: SimpleUserDto | null;
  createdAt: string;
}

export interface StockReceiptDetailDto extends StockReceiptSummaryDto {
  items: StockReceiptItemDto[];
}

export interface CreateStockReceiptResponse {
  receipt: StockReceiptDetailDto;
  warnings?: Array<{ bookId?: number; bookTitle?: string; message: string } | string>;
}

// ==========================================
// 3. FIFO BATCHES (STK-04)
// ==========================================
export interface BatchDto {
  id: number;
  batchCode: string;
  book: SimpleBookDto;
  receiptCode?: string | null;
  supplier?: SimpleSupplierDto | null;
  importPrice: number;
  quantityImported: number;
  quantityRemaining: number;
  importDate: string;
  createdAt: string;
}

// ==========================================
// 4. ADJUSTMENTS, TRANSACTIONS & LOW STOCK (STK-05 .. STK-07)
// ==========================================
export interface AdjustInventoryRequest {
  bookId: number;
  type: AdjustmentType;
  quantity: number;
  reason: AdjustmentReason;
  note?: string;
  importPrice?: number;
}

export interface InventoryTransactionDto {
  id: number;
  type: InventoryTransactionType;
  quantity: number;
  stockAfter: number;
  reference?: SimpleReferenceDto | null;
  reason?: string | null;
  note?: string | null;
  createdBy?: SimpleUserDto | null;
  createdAt: string;
}

export interface InventoryCardSummaryDto {
  bookId?: number;
  bookTitle?: string;
  openingStock?: number;
  totalIn?: number;
  totalOut?: number;
  closingStock?: number;
}

export interface InventoryTransactionPageDto {
  summary?: InventoryCardSummaryDto | null;
  items: InventoryTransactionDto[];
  page: PageMetadata;
}

export interface LowStockBookDto {
  book: SimpleBookDto;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: 'LOW_STOCK' | 'OUT_OF_STOCK';
  soldLast30Days: number;
  estimatedDaysOfStock: number;
  lastImportDate?: string | null;
  lastSupplier?: SimpleSupplierDto | null;
}

export interface LowStockPageDto {
  summary?: {
    lowStockCount: number;
    outOfStockCount: number;
    totalAlertCount?: number;
  } | null;
  items: LowStockBookDto[];
  page: PageMetadata;
}
