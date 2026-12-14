import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User,
  ClipboardList,
  MapPin,
  Star,
  Heart,
  Coins,
  Award,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthMutations } from '@/modules/auth/hooks/useAuthMutations';
import { useUserProfileQuery } from '@/modules/user/hooks/useUserQueries';
import { useOrderStatusCountsQuery } from '@/modules/order/hooks/useOrderQueries';
import { usePendingReviewsQuery } from '@/modules/review/hooks/useReviewQueries';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Card } from '@/components/ui/Card';
import { maskPhone } from '@/core/utils/masking';
import { cn } from '@/core/utils/cn';

const TIER_LABELS: Record<string, string> = {
  GOLD: 'Hạng Vàng',
  SILVER: 'Hạng Bạc',
  BRONZE: 'Hạng Đồng',
};

const PAGE_LABELS: Record<string, string> = {
  '/me/profile': 'Hồ sơ',
  '/me/orders': 'Đơn hàng',
  '/me/addresses': 'Địa chỉ',
  '/me/reviews': 'Đánh giá',
  '/wishlist': 'Yêu thích',
};

export interface CustomerAccountLayoutProps {
  children?: React.ReactNode;
}

export const CustomerAccountLayout: React.FC<CustomerAccountLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { logoutMutation } = useAuthMutations();

  const isCustomer = user?.role === 'CUSTOMER' && !user?.mustChangePassword;
  const { data: profile } = useUserProfileQuery();
  const { data: orderCounts } = useOrderStatusCountsQuery();
  const { data: pendingReviews } = usePendingReviewsQuery(0, 1, isCustomer);

  const activeOrderCount =
    (orderCounts?.PENDING ?? 0) + (orderCounts?.CONFIRMED ?? 0) + (orderCounts?.SHIPPING ?? 0);
  const pendingReviewCount = pendingReviews?.page?.totalElements ?? 0;

  const tierKey = profile?.tier || 'BRONZE';
  const tierLabel = TIER_LABELS[tierKey] || 'Hạng Đồng';
  const rewardPoints = profile?.rewardPoints ?? 0;

  const navItems = [
    {
      path: '/me/profile',
      label: 'Hồ sơ',
      icon: <User className="w-4 h-4 shrink-0" />,
    },
    {
      path: '/me/orders',
      label: 'Đơn hàng',
      icon: <ClipboardList className="w-4 h-4 shrink-0" />,
      badge: activeOrderCount > 0 ? activeOrderCount : undefined,
    },
    {
      path: '/me/addresses',
      label: 'Địa chỉ',
      icon: <MapPin className="w-4 h-4 shrink-0" />,
    },
    {
      path: '/me/reviews',
      label: 'Đánh giá',
      icon: <Star className="w-4 h-4 shrink-0" />,
      badge: pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    {
      path: '/wishlist',
      label: 'Yêu thích',
      icon: <Heart className="w-4 h-4 shrink-0" />,
    },
  ];

  const currentBreadcrumbLabel = location.pathname.startsWith('/me/orders/')
    ? 'Chi tiết đơn'
    : PAGE_LABELS[location.pathname] || 'Tài khoản';

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/'),
    });
  };

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: 'Tài khoản', to: '/me/profile' },
          { label: currentBreadcrumbLabel },
        ]}
      />

      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-4 lg:sticky lg:top-20">
          {/* Profile Summary Card */}
          <Card className="p-4 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
                {profile?.avatarUrl || user?.avatarUrl ? (
                  <img
                    src={(profile?.avatarUrl || user?.avatarUrl)!}
                    alt={user?.fullName || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (user?.fullName || 'U').charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {profile?.fullName || user?.fullName}
                </p>
                <p className="text-xs font-mono text-slate-400">
                  {maskPhone(profile?.phone || user?.phone || '')}
                </p>
              </div>
            </div>

            {isCustomer && (
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-2 text-blue-800">
                  <span className="text-3xs font-medium text-blue-600 flex items-center gap-1">
                    <Award className="w-3 h-3 shrink-0" /> Thành viên
                  </span>
                  <span className="text-xs font-bold mt-0.5 block truncate">{tierLabel}</span>
                </div>

                <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-2 text-blue-800">
                  <span className="text-3xs font-medium text-blue-600 flex items-center gap-1">
                    <Coins className="w-3 h-3 shrink-0" /> Điểm thưởng
                  </span>
                  <span className="text-xs font-bold mt-0.5 block tabular-nums truncate">
                    {rewardPoints.toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>
            )}
          </Card>

          {/* Navigation Menu */}
          <Card className="p-1.5 flex lg:flex-col gap-1 overflow-x-auto">
            <nav aria-label="Menu tài khoản" className="flex lg:flex-col gap-1 w-full">
              {navItems.map((item) => {
                const isActive =
                  location.pathname === item.path ||
                  (item.path === '/me/orders' && location.pathname.startsWith('/me/orders/'));

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'h-10 flex items-center justify-between gap-2 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150',
                      isActive
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                    {typeof item.badge === 'number' && (
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded-md text-3xs font-bold tabular-nums',
                          isActive ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="hidden lg:block pt-1.5 mt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="w-full h-10 flex items-center gap-2.5 px-3 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors duration-150 cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </nav>
          </Card>
        </aside>

        {/* Right Content Area */}
        <div className="flex-1 min-w-0 w-full">{children || <Outlet />}</div>
      </div>
    </div>
  );
};
