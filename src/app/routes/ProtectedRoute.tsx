import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';

export interface ProtectedRouteProps {
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (isLoading && !user) {
    return (
      <div className="py-20 flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span>Đang tải thông tin tài khoản...</span>
        </div>
      </div>
    );
  }

  // Staff / Manager / Admin accounts do not have Customer profile/order/address records (/api/v1/me/**)
  if (user && user.role !== 'CUSTOMER') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

