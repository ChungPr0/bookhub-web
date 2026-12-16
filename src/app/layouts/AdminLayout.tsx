import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  BookOpen,
  FolderTree,
  Feather,
  Building2,
  ClipboardList,
  Ticket,
  Settings,
  ShoppingCart,
  Truck,
  PackagePlus,
  Boxes,
  MessageSquare,
  Layers,
  AlertTriangle,
  Users,
  UserCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Menu,
} from 'lucide-react';
import { useAuthStore, UserRole } from '@/modules/auth/store/useAuthStore';
import { useAuthMutations } from '@/modules/auth/hooks/useAuthMutations';
import { useAdminOrderStatusCountsQuery } from '@/modules/order/hooks/useAdminOrderQueries';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/core/utils/cn';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles?: UserRole[];
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ROUTE_BREADCRUMB_MAP: Array<{ match: RegExp; group: string; label: string }> = [
  { match: /^\/admin\/dashboard/, group: 'Tổng quan', label: 'Tổng quan' },
  { match: /^\/admin\/reports/, group: 'Tổng quan', label: 'Báo cáo' },
  { match: /^\/admin\/books\/new/, group: 'Sản phẩm', label: 'Thêm sách' },
  { match: /^\/admin\/books\/\d+\/edit/, group: 'Sản phẩm', label: 'Sửa sách' },
  { match: /^\/admin\/books/, group: 'Sản phẩm', label: 'Sách' },
  { match: /^\/admin\/categories/, group: 'Sản phẩm', label: 'Danh mục' },
  { match: /^\/admin\/authors/, group: 'Sản phẩm', label: 'Tác giả' },
  { match: /^\/admin\/publishers/, group: 'Sản phẩm', label: 'Nhà xuất bản' },
  { match: /^\/admin\/reviews/, group: 'Sản phẩm', label: 'Đánh giá' },
  { match: /^\/admin\/orders\/\d+/, group: 'Bán hàng', label: 'Chi tiết đơn' },
  { match: /^\/admin\/orders/, group: 'Bán hàng', label: 'Đơn hàng' },
  { match: /^\/admin\/vouchers/, group: 'Bán hàng', label: 'Mã giảm giá' },
  { match: /^\/admin\/carts/, group: 'Bán hàng', label: 'Giỏ hàng' },
  { match: /^\/admin\/inventory\/receipts/, group: 'Kho hàng', label: 'Nhập kho' },
  { match: /^\/admin\/inventory\/batches/, group: 'Kho hàng', label: 'Lô tồn kho' },
  { match: /^\/admin\/inventory\/stock-cards/, group: 'Kho hàng', label: 'Thẻ kho' },
  { match: /^\/admin\/inventory\/low-stock/, group: 'Kho hàng', label: 'Cảnh báo tồn' },
  { match: /^\/admin\/inventory\/suppliers/, group: 'Kho hàng', label: 'Nhà cung cấp' },
  { match: /^\/admin\/customers\/\d+/, group: 'Hệ thống', label: 'Chi tiết khách' },
  { match: /^\/admin\/customers/, group: 'Hệ thống', label: 'Khách hàng' },
  { match: /^\/admin\/staff/, group: 'Hệ thống', label: 'Nhân viên' },
  { match: /^\/admin\/settings/, group: 'Hệ thống', label: 'Cấu hình' },
];

export const AdminLayout: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const { logoutMutation } = useAuthMutations();
  const { data: orderCounts } = useAdminOrderStatusCountsQuery();

  const pendingOrdersCount = orderCounts?.PENDING ?? 0;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login'),
    });
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Tổng quan',
      items: [
        {
          label: 'Tổng quan',
          path: '/admin/dashboard',
          icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Báo cáo',
          path: '/admin/reports',
          icon: <BarChart3 className="w-4 h-4 shrink-0" />,
          roles: ['ADMIN', 'MANAGER'],
        },
      ],
    },
    {
      title: 'Sản phẩm',
      items: [
        {
          label: 'Sách',
          path: '/admin/books',
          icon: <BookOpen className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Danh mục',
          path: '/admin/categories',
          icon: <FolderTree className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Tác giả',
          path: '/admin/authors',
          icon: <Feather className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Nhà xuất bản',
          path: '/admin/publishers',
          icon: <Building2 className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Đánh giá',
          path: '/admin/reviews',
          icon: <MessageSquare className="w-4 h-4 shrink-0" />,
        },
      ],
    },
    {
      title: 'Bán hàng',
      items: [
        {
          label: 'Đơn hàng',
          path: '/admin/orders',
          icon: <ClipboardList className="w-4 h-4 shrink-0" />,
          badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
        },
        {
          label: 'Mã giảm giá',
          path: '/admin/vouchers',
          icon: <Ticket className="w-4 h-4 shrink-0" />,
          roles: ['ADMIN', 'MANAGER'],
        },
        {
          label: 'Giỏ hàng',
          path: '/admin/carts',
          icon: <ShoppingCart className="w-4 h-4 shrink-0" />,
          roles: ['ADMIN'],
        },
      ],
    },
    {
      title: 'Kho hàng',
      items: [
        {
          label: 'Nhập kho',
          path: '/admin/inventory/receipts',
          icon: <PackagePlus className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Lô tồn kho',
          path: '/admin/inventory/batches',
          icon: <Boxes className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Thẻ kho',
          path: '/admin/inventory/stock-cards',
          icon: <Layers className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Cảnh báo tồn',
          path: '/admin/inventory/low-stock',
          icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Nhà cung cấp',
          path: '/admin/inventory/suppliers',
          icon: <Truck className="w-4 h-4 shrink-0" />,
        },
      ],
    },
    {
      title: 'Hệ thống',
      items: [
        {
          label: 'Khách hàng',
          path: '/admin/customers',
          icon: <Users className="w-4 h-4 shrink-0" />,
        },
        {
          label: 'Nhân viên',
          path: '/admin/staff',
          icon: <UserCheck className="w-4 h-4 shrink-0" />,
          roles: ['ADMIN'],
        },
        {
          label: 'Cấu hình',
          path: '/admin/settings',
          icon: <Settings className="w-4 h-4 shrink-0" />,
          roles: ['ADMIN', 'MANAGER'],
        },
      ],
    },
  ];

  const visibleGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => !item.roles || (role && item.roles.includes(role))),
    }))
    .filter((g) => g.items.length > 0);

  const matchedCrumb = ROUTE_BREADCRUMB_MAP.find((r) => r.match.test(location.pathname));

  const renderNavContent = (collapsed: boolean, onNavigate?: () => void) => (
    <div className="space-y-4">
      {visibleGroups.map((group) => (
        <div key={group.title} className="space-y-0.5">
          {!collapsed && (
            <p className="px-3 pb-1 text-3xs font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </p>
          )}
          {group.items.map((item) => {
            const isActive =
              location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'h-9 flex items-center justify-between gap-2.5 px-3 rounded-lg text-xs font-medium transition-colors duration-150',
                  collapsed && 'justify-center px-0',
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={cn(isActive ? 'text-blue-600' : 'text-slate-400')}>
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && typeof item.badge === 'number' && (
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded-md text-3xs font-bold tabular-nums shrink-0',
                      isActive ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Desktop Light Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex bg-white text-slate-700 flex-col justify-between shrink-0 sticky top-0 h-screen border-r border-slate-200',
          isSidebarCollapsed ? 'w-16' : 'w-60'
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            'h-16 flex items-center border-b border-slate-200 shrink-0',
            isSidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3.5'
          )}
        >
          {!isSidebarCollapsed && (
            <Link to="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 bg-blue-600 text-white rounded-lg flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="truncate">
                <span className="font-bold text-base text-slate-900 leading-none block">
                  BookHub
                </span>
                <span className="text-3xs font-semibold text-blue-600 mt-0.5 block">
                  Quản trị
                </span>
              </div>
            </Link>
          )}

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            aria-label={isSidebarCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            title={isSidebarCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Scrollable Nav */}
        <nav className="flex-1 overflow-y-auto p-2.5">{renderNavContent(isSidebarCollapsed)}</nav>

        {/* Bottom Actions */}
        <div className="p-2.5 border-t border-slate-200 space-y-0.5 shrink-0">
          <Link
            to="/"
            title="Cửa hàng"
            className={cn(
              'h-9 flex items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors duration-150',
              isSidebarCollapsed && 'justify-center px-0'
            )}
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Cửa hàng</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            className={cn(
              'w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors duration-150 cursor-pointer text-left',
              isSidebarCollapsed && 'justify-center px-0'
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Light Admin Drawer */}
      <Drawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        side="left"
        size="sm"
        title={
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>BookHub Quản trị</span>
          </div>
        }
      >
        <div className="space-y-5">
          {renderNavContent(false, () => setIsMobileDrawerOpen(false))}
          <div className="pt-4 border-t border-slate-200 space-y-1">
            <Link
              to="/"
              onClick={() => setIsMobileDrawerOpen(false)}
              className="h-9 flex items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            >
              <ExternalLink className="w-4 h-4" /> Cửa hàng
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4" /> Đăng xuất
            </button>
          </div>
        </div>
      </Drawer>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean White Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="lg:hidden -ml-1.5"
              aria-label="Mở menu quản trị"
            >
              <Menu className="w-5 h-5" />
            </Button>

            <div className="text-xs flex items-center gap-2 truncate">
              <span className="hidden sm:inline text-slate-400 font-medium">
                {matchedCrumb?.group || 'Quản trị'}
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {matchedCrumb?.label || 'Tổng quan'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight">
                {user?.fullName || 'Quản trị viên'}
              </p>
              <div className="mt-0.5 flex justify-end">
                <Badge variant="info" size="sm">
                  {user?.role || 'ADMIN'}
                </Badge>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-xs flex items-center justify-center overflow-hidden">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
              ) : user?.fullName ? (
                user.fullName.charAt(0).toUpperCase()
              ) : (
                'A'
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
