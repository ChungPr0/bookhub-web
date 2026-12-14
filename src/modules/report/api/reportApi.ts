import { axiosClient } from '@/core/http/axiosClient';
import {
  CustomerReportDto,
  DashboardPeriod,
  DashboardRealtimeDto,
  DashboardSummaryDto,
  InventoryReportDto,
  ReportGroupBy,
  RevenueReportDto,
  TopBookReportDto,
} from '../types/report.types';

export const reportApi = {
  // RPT-01
  getDashboardSummary: async (period: DashboardPeriod = 'TODAY'): Promise<DashboardSummaryDto> => {
    const res = await axiosClient.get<DashboardSummaryDto>('/admin/dashboard/summary', {
      params: { period },
    });
    return res.data;
  },

  // RPT-02
  getDashboardRealtime: async (): Promise<DashboardRealtimeDto> => {
    const res = await axiosClient.get<DashboardRealtimeDto>('/admin/dashboard/realtime');
    return res.data;
  },

  // RPT-03
  getRevenueReport: async (params: {
    from: string;
    to: string;
    groupBy?: ReportGroupBy;
  }): Promise<RevenueReportDto> => {
    const res = await axiosClient.get<RevenueReportDto>('/admin/reports/revenue', { params });
    return res.data;
  },

  // RPT-04
  getTopBooksReport: async (params: {
    from: string;
    to: string;
    sortBy?: 'QUANTITY' | 'REVENUE' | 'PROFIT';
    limit?: number;
  }): Promise<TopBookReportDto[]> => {
    const res = await axiosClient.get<TopBookReportDto[]>('/admin/reports/top-books', { params });
    return res.data;
  },

  // RPT-05
  getInventoryReport: async (
    params: { deadStockOnly?: boolean; page?: number; size?: number } = {}
  ): Promise<InventoryReportDto> => {
    const res = await axiosClient.get<InventoryReportDto>('/admin/reports/inventory', { params });
    return res.data;
  },

  // RPT-06
  getCustomerReport: async (params: { from: string; to: string }): Promise<CustomerReportDto> => {
    const res = await axiosClient.get<CustomerReportDto>('/admin/reports/customers', { params });
    return res.data;
  },

  // RPT-07: Download CSV / XLSX file
  exportRevenueReport: async (params: {
    from: string;
    to: string;
    groupBy: ReportGroupBy;
    format: 'CSV' | 'XLSX';
  }): Promise<void> => {
    const blob = (await axiosClient.get('/admin/reports/revenue/export', {
      params,
      responseType: 'blob',
    })) as unknown as Blob;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const ext = params.format.toLowerCase();
    link.download = `bookhub-revenue-${params.from}-${params.to}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
