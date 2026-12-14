import React, { useState } from 'react';
import {
  Download,
  TrendingUp,
  BookOpen,
  Package,
  Users,
  DollarSign,
  Layers,
  AlertTriangle,
  Repeat,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  useRevenueReportQuery,
  useTopBooksReportQuery,
  useInventoryReportQuery,
  useCustomerReportQuery,
  useExportRevenueReportMutation,
} from '../../hooks/useReportQueries';
import { ReportGroupBy } from '../../types/report.types';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  DataTableContainer,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { formatVND } from '@/core/utils/currency';
import { formatVNDate } from '@/core/utils/dateTime';

const DEFAULT_TO = new Date().toISOString().slice(0, 10);
const DEFAULT_FROM = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);

const formatCompactVND = (val: number) => {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}T`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}K`;
  return String(val);
};

type ReportTab = 'revenue' | 'top-books' | 'inventory' | 'customers';

export const AdminReportsPage: React.FC = () => {
  const [tab, setTab] = useState<ReportTab>('revenue');
  const [from, setFrom] = useState(DEFAULT_FROM);
  const [to, setTo] = useState(DEFAULT_TO);
  const [groupBy, setGroupBy] = useState<ReportGroupBy>('DAY');
  const [topSortBy, setTopSortBy] = useState<'QUANTITY' | 'REVENUE' | 'PROFIT'>('REVENUE');
  const [deadStockOnly, setDeadStockOnly] = useState(false);
  const [invPage, setInvPage] = useState(0);

  const { data: revData, isLoading: isLoadingRev } = useRevenueReportQuery({ from, to, groupBy });
  const { data: topBooks = [], isLoading: isLoadingTop } = useTopBooksReportQuery({
    from,
    to,
    sortBy: topSortBy,
    limit: 20,
  });
  const { data: invData, isLoading: isLoadingInv } = useInventoryReportQuery({
    deadStockOnly,
    page: invPage,
    size: 15,
  });
  const { data: custData, isLoading: isLoadingCust } = useCustomerReportQuery({ from, to });

  const exportMutation = useExportRevenueReportMutation();

  const inventoryItems = invData?.items?.items || [];
  const inventoryPageMeta = invData?.items?.page;

  return (
    <div className="space-y-5 pb-16">
      <PageHeader
        title="Báo cáo phân tích & tài chính"
        description="Phân tích doanh thu, lợi nhuận gộp, sách bán chạy, tồn kho và phân khúc khách hàng"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              isLoading={exportMutation.isPending}
              onClick={() => exportMutation.mutate({ from, to, groupBy, format: 'CSV' })}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Xuất CSV
            </Button>
            <Button
              isLoading={exportMutation.isPending}
              onClick={() => exportMutation.mutate({ from, to, groupBy, format: 'XLSX' })}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Xuất Excel
            </Button>
          </div>
        }
      />

      {/* Unified Tabs */}
      <Tabs<ReportTab>
        tabs={[
          { key: 'revenue', label: 'Doanh thu', icon: <TrendingUp className="w-3.5 h-3.5" /> },
          { key: 'top-books', label: 'Sách bán chạy', icon: <BookOpen className="w-3.5 h-3.5" /> },
          { key: 'inventory', label: 'Tồn kho', icon: <Package className="w-3.5 h-3.5" /> },
          { key: 'customers', label: 'Khách hàng', icon: <Users className="w-3.5 h-3.5" /> },
        ]}
        activeKey={tab}
        onChange={setTab}
        variant="pills"
      />

      {/* Date Range Filter */}
      {tab !== 'inventory' && (
        <FilterBar>
          <div className="w-40">
            <Input
              label="Từ ngày"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div className="w-40">
            <Input label="Đến ngày" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          {tab === 'revenue' && (
            <div className="w-40">
              <Select
                label="Nhóm theo"
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as ReportGroupBy)}
                options={[
                  { label: 'Theo ngày', value: 'DAY' },
                  { label: 'Theo tuần', value: 'WEEK' },
                  { label: 'Theo tháng', value: 'MONTH' },
                ]}
              />
            </div>
          )}
          {tab === 'top-books' && (
            <div className="w-48">
              <Select
                label="Xếp hạng theo"
                value={topSortBy}
                onChange={(e) => setTopSortBy(e.target.value as 'QUANTITY' | 'REVENUE' | 'PROFIT')}
                options={[
                  { label: 'Doanh thu', value: 'REVENUE' },
                  { label: 'Số lượng bán', value: 'QUANTITY' },
                  { label: 'Lợi nhuận gộp', value: 'PROFIT' },
                ]}
              />
            </div>
          )}
        </FilterBar>
      )}

      {/* TAB 1: REVENUE */}
      {tab === 'revenue' && (
        <div className="space-y-4">
          {isLoadingRev || !revData ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
              <DataTableContainer isLoading skeletonColumns={6} skeletonRows={6}>
                <div />
              </DataTableContainer>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard
                  label="Doanh thu thuần"
                  value={formatVND(revData.summary.netRevenue)}
                  icon={<DollarSign className="w-5 h-5" />}
                  tone="blue"
                />
                <StatCard
                  label="Giá vốn"
                  value={formatVND(revData.summary.costOfGoods)}
                  icon={<Layers className="w-5 h-5" />}
                  tone="slate"
                />
                <StatCard
                  label="Lợi nhuận gộp"
                  value={formatVND(revData.summary.grossProfit)}
                  subtext={`Biên lợi nhuận ${revData.summary.grossMarginPercent.toFixed(1)}%`}
                  icon={<TrendingUp className="w-5 h-5" />}
                  tone="emerald"
                />
                <StatCard
                  label="Đơn hoàn tất / Trả hàng"
                  value={
                    <span>
                      <span className="text-emerald-600">{revData.summary.completedOrders}</span>
                      {' / '}
                      <span className="text-rose-600">{revData.summary.returnedOrders}</span>
                    </span>
                  }
                  icon={<Package className="w-5 h-5" />}
                  tone="blue"
                />
              </div>

              {/* Financial Deductions & Returns Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs tabular-nums">
                <Card className="bg-slate-50/70 px-4 py-3 flex items-center justify-between">
                  <span className="text-slate-500">Doanh thu gộp:</span>
                  <strong className="text-slate-800">{formatVND(revData.summary.grossSales)}</strong>
                </Card>
                <Card className="bg-slate-50/70 px-4 py-3 flex items-center justify-between">
                  <span className="text-slate-500">Giảm voucher:</span>
                  <strong className="text-amber-700">
                    -{formatVND(revData.summary.voucherDiscount)}
                  </strong>
                </Card>
                <Card className="bg-slate-50/70 px-4 py-3 flex items-center justify-between">
                  <span className="text-slate-500">Quy đổi điểm:</span>
                  <strong className="text-amber-700">
                    -{formatVND(revData.summary.pointsDiscount)}
                  </strong>
                </Card>
                <Card className="bg-rose-50/70 border-rose-200 px-4 py-3 flex items-center justify-between">
                  <span className="text-rose-700 font-medium">Giá trị hoàn trả:</span>
                  <strong className="text-rose-700">
                    {formatVND(revData.summary.returnedAmount)}
                  </strong>
                </Card>
              </div>

              {/* Revenue vs COGS vs Gross Profit Chart */}
              {revData.series.length > 0 && (
                <Card className="p-5 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Biểu đồ Doanh thu thuần — Giá vốn — Lợi nhuận gộp
                    </h3>
                    <p className="text-2xs text-slate-400">
                      So sánh hiệu quả kinh doanh theo từng kỳ đã chọn
                    </p>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={revData.series}
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="periodLabel"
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
                          formatter={(val, name) => [formatVND(Number(val) || 0), String(name)]}
                          contentStyle={{
                            borderRadius: '10px',
                            border: '1px solid #e2e8f0',
                            fontSize: '12px',
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar
                          dataKey="netRevenue"
                          name="Doanh thu thuần"
                          fill="#2563EB"
                          radius={[4, 4, 0, 0]}
                          isAnimationActive={false}
                        />
                        <Bar
                          dataKey="costOfGoods"
                          name="Giá vốn"
                          fill="#93C5FD"
                          radius={[4, 4, 0, 0]}
                          isAnimationActive={false}
                        />
                        <Bar
                          dataKey="grossProfit"
                          name="Lợi nhuận gộp"
                          fill="#60A5FA"
                          radius={[4, 4, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}

              <DataTableContainer
                isEmpty={revData.series.length === 0}
                emptyTitle="Không có dữ liệu doanh thu"
                emptyDescription="Không có dữ liệu doanh thu trong khoảng thời gian đã chọn."
              >
                <Table>
                  <TableHeader>
                    <tr>
                      <TableHead>Kỳ báo cáo</TableHead>
                      <TableHead className="text-right">Đơn hàng</TableHead>
                      <TableHead className="text-right">Sách bán</TableHead>
                      <TableHead className="text-right">Doanh thu thuần</TableHead>
                      <TableHead className="text-right">Giá vốn</TableHead>
                      <TableHead className="text-right">Lợi nhuận gộp</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody className="tabular-nums text-xs">
                    {revData.series.map((s) => (
                      <TableRow key={s.periodStart}>
                        <TableCell className="font-semibold text-slate-900">{s.periodLabel}</TableCell>
                        <TableCell className="text-right">{s.orderCount}</TableCell>
                        <TableCell className="text-right">{s.itemsSold}</TableCell>
                        <TableCell className="text-right font-bold text-blue-600">
                          {formatVND(s.netRevenue)}
                        </TableCell>
                        <TableCell className="text-right">{formatVND(s.costOfGoods)}</TableCell>
                        <TableCell className="text-right font-bold text-emerald-600">
                          {formatVND(s.grossProfit)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </DataTableContainer>
            </>
          )}
        </div>
      )}

      {/* TAB 2: TOP BOOKS */}
      {tab === 'top-books' && (
        <DataTableContainer
          isLoading={isLoadingTop}
          isEmpty={topBooks.length === 0}
          skeletonColumns={7}
          skeletonRows={8}
          emptyTitle="Chưa có dữ liệu sách bán chạy"
          emptyDescription="Chưa có dữ liệu sách bán chạy trong khoảng thời gian đã chọn."
        >
          <Table>
            <TableHeader>
              <tr>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Tác phẩm</TableHead>
                <TableHead className="text-right">Đã bán</TableHead>
                <TableHead className="text-right">Doanh thu</TableHead>
                <TableHead className="text-right">Giá vốn</TableHead>
                <TableHead className="text-right">Lợi nhuận gộp</TableHead>
                <TableHead className="text-right">Tồn kho</TableHead>
              </tr>
            </TableHeader>
            <TableBody className="tabular-nums text-xs">
              {topBooks.map((tb) => (
                <TableRow key={tb.book.id}>
                  <TableCell className="font-bold text-slate-500">#{tb.rank}</TableCell>
                  <TableCell>
                    <p className="font-semibold text-slate-900">{tb.book.title}</p>
                    {tb.book.isbn && (
                      <p className="text-3xs font-mono text-slate-400">ISBN: {tb.book.isbn}</p>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-semibold">{tb.quantitySold}</TableCell>
                  <TableCell className="text-right font-bold text-blue-600">
                    {formatVND(tb.revenue)}
                  </TableCell>
                  <TableCell className="text-right text-slate-500">
                    {formatVND(tb.costOfGoods)}
                  </TableCell>
                  <TableCell className="text-right font-bold text-emerald-600">
                    {formatVND(tb.profit)}
                  </TableCell>
                  <TableCell className="text-right">{tb.currentStock}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTableContainer>
      )}

      {/* TAB 3: INVENTORY */}
      {tab === 'inventory' && (
        <div className="space-y-4">
          {isLoadingInv || !invData ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
              <DataTableContainer isLoading skeletonColumns={7} skeletonRows={7}>
                <div />
              </DataTableContainer>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard
                  label="Tổng đầu sách / Tổng SL"
                  value={`${invData.summary.totalTitles} / ${invData.summary.totalQuantity.toLocaleString('vi-VN')}`}
                  icon={<Package className="w-5 h-5" />}
                  tone="slate"
                />
                <StatCard
                  label="Giá trị vốn tồn kho"
                  value={formatVND(invData.summary.totalStockValue)}
                  icon={<DollarSign className="w-5 h-5" />}
                  tone="blue"
                />
                <StatCard
                  label="Giá trị bán lẻ dự kiến"
                  value={formatVND(invData.summary.totalRetailValue)}
                  icon={<TrendingUp className="w-5 h-5" />}
                  tone="emerald"
                />
                <StatCard
                  label="Hàng tồn đọng (> 90 ngày)"
                  value={`${invData.summary.deadStockCount} đầu sách`}
                  icon={<AlertTriangle className="w-5 h-5" />}
                  tone="rose"
                />
              </div>

              <FilterBar className="justify-between">
                <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                  <Checkbox
                    checked={deadStockOnly}
                    onChange={(e) => {
                      setDeadStockOnly(e.target.checked);
                      setInvPage(0);
                    }}
                    label="Chỉ hiện hàng tồn đọng (> 90 ngày)"
                  />
                  <span className="text-xs text-slate-500 tabular-nums">
                    Sắp hết: <strong className="text-amber-600">{invData.summary.lowStockCount}</strong> • Hết hàng:{' '}
                    <strong className="text-rose-600">{invData.summary.outOfStockCount}</strong>
                  </span>
                </div>
              </FilterBar>

              <DataTableContainer
                isEmpty={inventoryItems.length === 0}
                emptyTitle="Không có dữ liệu tồn kho"
                emptyDescription="Không có đầu sách nào phù hợp bộ lọc tồn kho."
                page={inventoryPageMeta}
                onPageChange={(p) => setInvPage(p)}
              >
                <Table>
                  <TableHeader>
                    <tr>
                      <TableHead>Tác phẩm</TableHead>
                      <TableHead className="text-right">Tồn kho</TableHead>
                      <TableHead className="text-right">Giá nhập TB</TableHead>
                      <TableHead className="text-right">Giá trị vốn</TableHead>
                      <TableHead className="text-right">Giá trị bán lẻ</TableHead>
                      <TableHead className="text-right">Bán 90 ngày</TableHead>
                      <TableHead className="text-center">Tình trạng</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody className="tabular-nums text-xs">
                    {inventoryItems.map((item) => {
                      const id = item.book?.id ?? item.bookId ?? 0;
                      const title = item.book?.title ?? item.title ?? '—';
                      const isbn = item.book?.isbn ?? item.isbn;
                      const sold90 = item.soldLast90Days ?? 0;
                      const isDead = item.deadStock ?? (item.stockQuantity > 0 && sold90 === 0);
                      return (
                        <TableRow key={id}>
                          <TableCell>
                            <p className="font-semibold text-slate-900 line-clamp-1">{title}</p>
                            <p className="text-3xs font-mono text-slate-400">
                              {isbn ? `ISBN: ${isbn}` : `ID: ${id}`}
                              {item.lastSoldAt ? ` • Bán cuối: ${formatVNDate(item.lastSoldAt)}` : ''}
                            </p>
                          </TableCell>
                          <TableCell className="text-right font-bold text-slate-900">
                            {item.stockQuantity.toLocaleString('vi-VN')}
                          </TableCell>
                          <TableCell className="text-right text-slate-500">
                            {item.avgImportPrice ? formatVND(item.avgImportPrice) : '—'}
                          </TableCell>
                          <TableCell className="text-right font-bold text-blue-600">
                            {formatVND(item.stockValue)}
                          </TableCell>
                          <TableCell className="text-right font-semibold text-emerald-600">
                            {formatVND(item.retailValue)}
                          </TableCell>
                          <TableCell className="text-right font-semibold">{sold90}</TableCell>
                          <TableCell className="text-center">
                            {isDead ? (
                              <Badge variant="destructive" size="sm" dot>
                                Tồn đọng 90d
                              </Badge>
                            ) : (
                              <Badge variant="success" size="sm" dot>
                                Luân chuyển tốt
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </DataTableContainer>
            </>
          )}
        </div>
      )}

      {/* TAB 4: CUSTOMERS */}
      {tab === 'customers' && (
        <div className="space-y-4">
          {isLoadingCust || !custData ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
              <DataTableContainer isLoading skeletonColumns={4} skeletonRows={6}>
                <div />
              </DataTableContainer>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <StatCard
                  label="Tỷ lệ mua lại (≥ 2 đơn)"
                  value={`${custData.repeatPurchaseRate.toFixed(1)}%`}
                  icon={<Repeat className="w-5 h-5" />}
                  tone="blue"
                />
                {custData.tierDistribution.map((td) => (
                  <StatCard
                    key={td.tier}
                    label={`Hạng ${td.tier === 'GOLD' ? 'Vàng' : td.tier === 'SILVER' ? 'Bạc' : td.tier === 'BRONZE' ? 'Đồng' : td.tier}`}
                    value={`${td.count} khách`}
                    subtext={`${td.percent.toFixed(1)}% tổng khách hàng`}
                    icon={<Users className="w-5 h-5" />}
                    tone={td.tier === 'GOLD' ? 'amber' : td.tier === 'SILVER' ? 'blue' : 'slate'}
                  />
                ))}
              </div>

              <DataTableContainer
                isEmpty={custData.topCustomers.length === 0}
                emptyTitle="Chưa có dữ liệu khách hàng"
                emptyDescription="Chưa có dữ liệu khách hàng trong khoảng thời gian đã chọn."
              >
                <Table>
                  <TableHeader>
                    <tr>
                      <TableHead>Top khách hàng</TableHead>
                      <TableHead className="text-center">Hạng</TableHead>
                      <TableHead className="text-right">Số đơn</TableHead>
                      <TableHead className="text-right">Tổng chi tiêu</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody className="tabular-nums text-xs">
                    {custData.topCustomers.map((tc) => (
                      <TableRow key={tc.customer.id}>
                        <TableCell>
                          <p className="font-semibold text-slate-900">{tc.customer.fullName}</p>
                          <p className="text-2xs font-mono text-slate-400">{tc.customer.phone}</p>
                        </TableCell>
                        <TableCell className="text-center">
                          <StatusBadge domain="tier" status={tc.customer.tier} dot={false} />
                        </TableCell>
                        <TableCell className="text-right font-semibold">{tc.orderCount}</TableCell>
                        <TableCell className="text-right font-bold text-blue-600">
                          {formatVND(tc.totalSpent)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </DataTableContainer>
            </>
          )}
        </div>
      )}
    </div>
  );
};
