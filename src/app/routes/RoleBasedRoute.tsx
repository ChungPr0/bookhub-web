import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/modules/auth/store/useAuthStore';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { ShieldAlert, Loader2 } from 'lucide-react';

export interface RoleBasedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactElement;
}

export const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ allowedRoles, children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (isLoading && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span>Đang kiểm tra phiên đăng nhập...</span>
        </div>
      </div>
    );
  }

  if (user?.mustChangePassword) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-6">
          <EmptyState
            icon={<ShieldAlert className="w-6 h-6 text-rose-600" />}
            title="Không có quyền truy cập"
            description="Tài khoản của bạn không có quyền mở trang này."
            actionLabel="Về trang chủ"
            onAction={() => (window.location.href = '/')}
            className="border-0 bg-transparent py-4"
          />
        </Card>
      </div>
    );
  }

  return children;
};
