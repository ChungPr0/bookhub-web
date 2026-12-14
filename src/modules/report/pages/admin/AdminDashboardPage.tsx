import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Users,
  DollarSign,
  AlertCircle,
  BarChart3,
  Activity,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  useDashboardSummaryQuery,
  useDashboardRealtimeQuery,
} from '../../hooks/useReportQueries';
import { DashboardPeriod } from '../../types/report.types';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatVND } from '@/core/utils/currency';

const formatCompactVND = (val: number) => {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}T`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}K`;
  return String(val);
};

export const AdminDashboardPage: React.FC = () => {
  const [period, setPeriod] = useState<DashboardPeriod>('LAST_30_DAYS');

  const { data: summary, isLoading } = useDashboardSummaryQuery(period);
  const { data: realtime } = useDashboardRealtimeQuery();

  const pending = summary?.pendingActions;
  const chartData = summary?.revenueChart || [];
  const topBooks = summary?.topBooks || [];

  const revChange = summary?.revenue?.changePercent ?? 0;
  const custChange = summary?.newCustomers?.changePercent ?? 0;

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Bảng điều khiển tổng quan"
        description="Theo dõi doanh thu, đơn hàng, hoạt động thời gian thực và cảnh báo vận hành"
        actions={
          <div className="flex items-center gap-2">
            <div className="w-40 shrink-0">
              <Select
                value={period}
                onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}
                options={[
                  { label: 'Hôm nay', value: 'TODAY' },
                  { label: '7 ngày qua', value: 'LAST_7_DAYS' },
                  { label: '30 ngày qua', value: 'LAST_30_DAYS' },
                  { label: 'Tháng này', value: 'THIS_MONTH' },
                ]}
              />
            </div>
            <Link to="/admin/reports" className="shrink-0">
              <Button variant="outline" leftIcon={<BarChart3 className="w-4 h-4" />}>
                Báo cáo chi tiết
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Doanh thu thuần"
          value={
            isLoading ? (
              <Skeleton className="h-6 w-28" />
            ) : (
              formatVND(summary?.revenue?.value ?? 0)
            )
          }
          subtext={
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-semibold tabular-nums ${
                  revChange >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {revChange >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {revChange >= 0 ? '+' : ''}
                {revChange.toFixed(1)}%
              </span>
              <span className="text-slate-400">so với kỳ trước</span>
            </span>
          }
          icon={<DollarSign className="w-5 h-5" />}
          tone="blue"
        />

        <StatCard
          label="Tổng đơn hàng"
          value={
            isLoading ? (
              <Skeleton className="h-6 w-16" />
            ) : (
              (summary?.orders?.total ?? 0).toLocaleString('vi-VN')
            )
          }
          subtext={
            <span className="tabular-nums">
              Đã bán{' '}
              <strong className="text-slate-700">
                {(summary?.itemsSold ?? 0).toLocaleString('vi-VN')}
              </strong>{' '}
              cuốn sách
            </span>
          }
          icon={<ShoppingBag className="w-5 h-5" />}
          tone="blue"
        />

        <StatCard
          label="Giá trị đơn TB (AOV)"
          value={
            isLoading ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              formatVND(summary?.avgOrderValue ?? 0)
            )
          }
          subtext="Doanh thu trung bình mỗi đơn hàng"
          icon={<TrendingUp className="w-5 h-5" />}
          tone="emerald"
        />

        <StatCard
          label="Khách hàng mới"
          value={
            isLoading ? (
              <Skeleton className="h-6 w-16" />
            ) : (
              (summary?.newCustomers?.value ?? 0).toLocaleString('vi-VN')
            )
          }
          subtext={
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-semibold tabular-nums ${
                  custChange >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {custChange >= 0 ? '+' : ''}
                {custChange.toFixed(1)}%
              </span>
              <span className="text-slate-400">so với kỳ trước</span>
            </span>
          }
          icon={<Users className="w-5 h-5" />}
          tone="amber"
        />
      </div>

      {/* Realtime Today Strip */}
      {realtime && (
        <Card className="bg-blue-50/60 border-blue-200 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-blue-200 text-blue-600">
              <Activity className="w-4 h-4" />
            </span>
            <div>
              <p className="text-2xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                Vận hành hôm nay (Trực tiếp)
              </p>
              <p className="text-xs text-slate-600 mt-1 tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Doanh thu:{' '}
                  <strong className="text-slate-900">
                    {formatVND(realtime.todaySummary.todayNetRevenue)}
                  </strong>
                </span>
                <span>
                  Đơn phát sinh:{' '}
                  <strong className="text-slate-900">{realtime.todaySummary.todayOrdersCount}</strong>
                </span>
                <span>
                  Hoàn tất:{' '}
                  <strong className="text-emerald-700">
                    {realtime.todaySummary.todayCompletedCount}
                  </strong>
                </span>
                <span>
                  Tỷ lệ hủy:{' '}
                  <strong className="text-rose-600">
                    {realtime.todaySummary.cancellationRate.toFixed(1)}%
                  </strong>
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs tabular-nums">
            <Link
              to="/admin/orders"
              className="px-3 py-1.5 rounded-lg bg-white hover:border-blue-400 border border-blue-200 text-slate-700 transition-colors duration-150"
            >
              Chờ duyệt:{' '}
              <strong className="text-amber-600">{realtime.urgentQueues.unconfirmedOrdersCount}</strong>
            </Link>
            <Link
              to="/admin/orders"
              className="px-3 py-1.5 rounded-lg bg-white hover:border-blue-400 border border-blue-200 text-slate-700 transition-colors duration-150"
            >
              Chờ giao:{' '}
              <strong className="text-blue-600">{realtime.urgentQueues.pendingShipmentCount}</strong>
            </Link>
            <Link
              to="/admin/orders"
              className="px-3 py-1.5 rounded-lg bg-white hover:border-blue-400 border border-blue-200 text-slate-700 transition-colors duration-150"
            >
              Chờ CK:{' '}
              <strong className="text-emerald-600">
                {realtime.urgentQueues.unpaidBankTransferCount}
              </strong>
            </Link>
          </div>
        </Card>
      )}

      {/* Pending Actions Alerts */}
      {pending && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: 'Đơn chờ xác nhận', value: pending.pendingOrders, to: '/admin/orders' },
            { label: 'CK chờ duyệt tiền', value: pending.unpaidBankTransfers, to: '/admin/orders' },
            { label: 'Đơn chờ hoàn tiền', value: pending.refundPending, to: '/admin/orders' },
            {
              label: 'Sách sắp hết kho',
              value: pending.lowStockBooks,
              to: '/admin/inventory/low-stock',
            },
            {
              label: 'Sách hết sạch kho',
              value: pending.outOfStockBooks,
              to: '/admin/inventory/low-stock',
            },
            {
              label: 'Đánh giá chưa trả lời',
              value: pending.reviewsWithoutReply,
              to: '/admin/reviews',
            },
          ].map((item) => {
            const hasAlert = item.value > 0;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`group rounded-xl border p-4 transition-colors duration-150 flex flex-col justify-between gap-2 ${
                  hasAlert
                    ? 'bg-white border-amber-200 hover:border-amber-400'
                    : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-2xs text-slate-500 font-semibold leading-snug">
                    {item.label}
                  </span>
                  {hasAlert ? (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 shrink-0 transition-colors duration-150" />
                  )}
                </div>
                <p
                  className={`text-xl font-bold tabular-nums ${
                    hasAlert ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {item.value.toLocaleString('vi-VN')}
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {/* Revenue Chart & Top Books */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Biểu đồ doanh thu theo chu kỳ</h3>
              <p className="text-2xs text-slate-400 mt-0.5">
                Đơn vị tính: VNĐ (doanh thu thuần đã xác nhận)
              </p>
            </div>
          </div>

          {isLoading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v) => formatCompactVND(Number(v) || 0)}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                  />
                  <Tooltip
                    formatter={(val) => [formatVND(Number(val) || 0), 'Doanh thu']}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563EB"
                    fill="url(#revenueAreaFill)"
                    strokeWidth={2}
                    isAnimationActive={false}
                    activeDot={{ r: 4, fill: '#2563EB', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Top sách bán chạy</h3>
            <Link
              to="/admin/reports"
              className="text-2xs font-semibold text-blue-600 hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 pt-1">
              {[1, 2, 3, 4, 5].map((idx) => (
                <Skeleton key={idx} className="h-11 w-full rounded-lg" />
              ))}
            </div>
          ) : topBooks.length === 0 ? (
            <p className="text-xs text-slate-400 py-10 text-center">Chưa có dữ liệu bán hàng.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {topBooks.map((tb, idx) => (
                <div key={tb.book.id} className="py-2.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-2xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        idx === 0
                          ? 'bg-blue-600 text-white'
                          : idx === 1
                            ? 'bg-blue-100 text-blue-700'
                            : idx === 2
                              ? 'bg-blue-50 text-blue-600'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 line-clamp-1">{tb.book.title}</p>
                      <p className="text-2xs text-slate-400 tabular-nums">
                        Đã bán: {tb.quantitySold.toLocaleString('vi-VN')} cuốn
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-blue-600 shrink-0 tabular-nums">
                    {formatVND(tb.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
