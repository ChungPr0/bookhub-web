import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { reportApi } from '../api/reportApi';
import { DashboardPeriod, ReportGroupBy } from '../types/report.types';

export const useDashboardSummaryQuery = (period: DashboardPeriod = 'TODAY') => {
  return useQuery({
    queryKey: ['admin', 'dashboard', 'summary', period],
    queryFn: () => reportApi.getDashboardSummary(period),
    staleTime: 60 * 1000,
  });
};

export const useDashboardRealtimeQuery = () => {
  return useQuery({
    queryKey: ['admin', 'dashboard', 'realtime'],
    queryFn: () => reportApi.getDashboardRealtime(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
};

export const useRevenueReportQuery = (params: {
  from: string;
  to: string;
  groupBy?: ReportGroupBy;
}) => {
  return useQuery({
    queryKey: ['admin', 'reports', 'revenue', params],
    queryFn: () => reportApi.getRevenueReport(params),
    enabled: Boolean(params.from && params.to),
    staleTime: 60 * 1000,
  });
};

export const useTopBooksReportQuery = (params: {
  from: string;
  to: string;
  sortBy?: 'QUANTITY' | 'REVENUE' | 'PROFIT';
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['admin', 'reports', 'top-books', params],
    queryFn: () => reportApi.getTopBooksReport(params),
    enabled: Boolean(params.from && params.to),
    staleTime: 60 * 1000,
  });
};

export const useInventoryReportQuery = (
  params: { deadStockOnly?: boolean; page?: number; size?: number } = {}
) => {
  return useQuery({
    queryKey: ['admin', 'reports', 'inventory', params],
    queryFn: () => reportApi.getInventoryReport(params),
    staleTime: 60 * 1000,
  });
};

export const useCustomerReportQuery = (params: { from: string; to: string }) => {
  return useQuery({
    queryKey: ['admin', 'reports', 'customers', params],
    queryFn: () => reportApi.getCustomerReport(params),
    enabled: Boolean(params.from && params.to),
    staleTime: 60 * 1000,
  });
};

export const useExportRevenueReportMutation = () => {
  return useMutation({
    mutationFn: (params: {
      from: string;
      to: string;
      groupBy: ReportGroupBy;
      format: 'CSV' | 'XLSX';
    }) => reportApi.exportRevenueReport(params),
    onSuccess: () => {
      toast.success('Đã xuất file báo cáo thành công!');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xuất file báo cáo.');
    },
  });
};
