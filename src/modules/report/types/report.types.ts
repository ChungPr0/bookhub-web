import { PageResponse } from '@/core/types/api.types';
import { MembershipTier as CustomerTier } from '@/modules/user/types/user.types';

export type DashboardPeriod = 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH';
export type ReportGroupBy = 'DAY' | 'WEEK' | 'MONTH';

// RPT-01
export interface DashboardSummaryDto {
  period: {
    type: string;
    from: string;
    to: string;
  };
  revenue: {
    value: number;
    previousValue: number;
    changePercent: number;
  };
  orders: {
    total: number;
    previousTotal: number;
    changePercent: number;
    byStatus: Record<string, number>;
  };
  newCustomers: {
    value: number;
    previousValue: number;
    changePercent: number;
  };
  avgOrderValue: number;
  itemsSold: number;
  pendingActions: {
    pendingOrders: number;
    unpaidBankTransfers: number;
    refundPending: number;
    lowStockBooks: number;
    outOfStockBooks: number;
    reviewsWithoutReply: number;
  };
  revenueChart: Array<{
    timeLabel: string;
    revenue: number;
    orderCount: number;
  }>;
  topBooks: Array<{
    book: { id: number; title: string; slug: string; thumbnailUrl?: string | null };
    quantitySold: number;
    revenue: number;
  }>;
}

// RPT-02
export interface DashboardRealtimeDto {
  asOfTime: string;
  todaySummary: {
    todayGrossRevenue: number;
    todayNetRevenue: number;
    todayOrdersCount: number;
    todayCompletedCount: number;
    todayCancelledCount: number;
    cancellationRate: number;
    averageProcessingTimeMinutes: number;
  };
  hourlyBreakdown: Array<{
    hour: number;
    orders: number;
    revenue: number;
  }>;
  urgentQueues: {
    unconfirmedOrdersCount: number;
    pendingShipmentCount: number;
    unpaidBankTransferCount: number;
    returnRequestsCount: number;
  };
}

// RPT-03
export interface RevenueReportDto {
  summary: {
    grossSales: number;
    voucherDiscount: number;
    pointsDiscount: number;
    netRevenue: number;
    costOfGoods: number;
    grossProfit: number;
    grossMarginPercent: number;
    completedOrders: number;
    returnedOrders: number;
    returnedAmount: number;
  };
  series: Array<{
    periodStart: string;
    periodLabel: string;
    netRevenue: number;
    costOfGoods: number;
    grossProfit: number;
    orderCount: number;
    itemsSold: number;
  }>;
}

// RPT-04
export interface TopBookReportDto {
  rank: number;
  book: {
    id: number;
    isbn?: string | null;
    title: string;
    thumbnailUrl?: string | null;
    authors: Array<{ id: number; name: string }>;
  };
  quantitySold: number;
  revenue: number;
  costOfGoods: number;
  profit: number;
  currentStock: number;
}

// RPT-05
export interface InventoryReportItemDto {
  book?: {
    id: number;
    isbn?: string | null;
    title: string;
    thumbnailUrl?: string | null;
  };
  bookId?: number;
  title?: string;
  isbn?: string | null;
  stockQuantity: number;
  stockValue: number;
  retailValue: number;
  avgImportPrice?: number | null;
  soldLast90Days?: number | null;
  lastSoldAt?: string | null;
  daysSinceLastSale?: number | null;
  deadStock?: boolean;
}

export interface InventoryReportDto {
  summary: {
    totalTitles: number;
    totalQuantity: number;
    totalStockValue: number;
    totalRetailValue: number;
    lowStockCount: number;
    outOfStockCount: number;
    deadStockCount: number;
  };
  items: PageResponse<InventoryReportItemDto>;
}

// RPT-06
export interface CustomerReportDto {
  tierDistribution: Array<{
    tier: CustomerTier;
    count: number;
    percent: number;
  }>;
  newCustomersSeries: Array<{
    date: string;
    count: number;
  }>;
  topCustomers: Array<{
    customer: { id: number; fullName: string; phone: string; tier: CustomerTier };
    orderCount: number;
    totalSpent: number;
  }>;
  repeatPurchaseRate: number;
}
