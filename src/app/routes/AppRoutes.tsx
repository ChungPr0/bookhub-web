import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { CustomerAccountLayout } from '../layouts/CustomerAccountLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleBasedRoute } from './RoleBasedRoute';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { PageLoadingFallback } from '@/components/ui/Skeleton';
import { NotFoundPage } from '@/components/common/NotFoundPage';

// Eager HomePage for instant initial render
import { HomePage } from '@/modules/catalog/pages/HomePage';

// Lazy Storefront & Customer Pages
const BookCatalogPage = lazy(() =>
  import('@/modules/catalog/pages/BookCatalogPage').then((m) => ({ default: m.BookCatalogPage }))
);
const BookDetailPage = lazy(() =>
  import('@/modules/catalog/pages/BookDetailPage').then((m) => ({ default: m.BookDetailPage }))
);
const AuthorListPage = lazy(() =>
  import('@/modules/catalog/pages/AuthorListPage').then((m) => ({ default: m.AuthorListPage }))
);
const AuthorDetailPage = lazy(() =>
  import('@/modules/catalog/pages/AuthorDetailPage').then((m) => ({ default: m.AuthorDetailPage }))
);
const PublisherListPage = lazy(() =>
  import('@/modules/catalog/pages/PublisherListPage').then((m) => ({
    default: m.PublisherListPage,
  }))
);
const PublisherDetailPage = lazy(() =>
  import('@/modules/catalog/pages/PublisherDetailPage').then((m) => ({
    default: m.PublisherDetailPage,
  }))
);
const CartPage = lazy(() =>
  import('@/modules/cart/pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const WishlistPage = lazy(() =>
  import('@/modules/cart/pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CheckoutPage = lazy(() =>
  import('@/modules/order/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const PaymentReturnPage = lazy(() =>
  import('@/modules/order/pages/PaymentReturnPage').then((m) => ({ default: m.PaymentReturnPage }))
);
const OrderHistoryPage = lazy(() =>
  import('@/modules/order/pages/OrderHistoryPage').then((m) => ({ default: m.OrderHistoryPage }))
);
const OrderDetailPage = lazy(() =>
  import('@/modules/order/pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage }))
);
const CustomerProfilePage = lazy(() =>
  import('@/modules/user/pages/CustomerProfilePage').then((m) => ({
    default: m.CustomerProfilePage,
  }))
);
const AddressListPage = lazy(() =>
  import('@/modules/user/pages/AddressListPage').then((m) => ({ default: m.AddressListPage }))
);
const CustomerReviewsPage = lazy(() =>
  import('@/modules/review/pages/CustomerReviewsPage').then((m) => ({
    default: m.CustomerReviewsPage,
  }))
);

// Lazy Auth Pages
const LoginPage = lazy(() =>
  import('@/modules/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/modules/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/modules/auth/pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);

// Lazy Admin Portal Pages (isolated chunk)
const AdminDashboardPage = lazy(() =>
  import('@/modules/report/pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminReportsPage = lazy(() =>
  import('@/modules/report/pages/admin/AdminReportsPage').then((m) => ({
    default: m.AdminReportsPage,
  }))
);
const AdminBookListPage = lazy(() =>
  import('@/modules/catalog/pages/admin/AdminBookListPage').then((m) => ({
    default: m.AdminBookListPage,
  }))
);
const AdminBookFormPage = lazy(() =>
  import('@/modules/catalog/pages/admin/AdminBookFormPage').then((m) => ({
    default: m.AdminBookFormPage,
  }))
);
const AdminCategoryListPage = lazy(() =>
  import('@/modules/catalog/pages/admin/AdminCategoryListPage').then((m) => ({
    default: m.AdminCategoryListPage,
  }))
);
const AdminAuthorListPage = lazy(() =>
  import('@/modules/catalog/pages/admin/AdminAuthorListPage').then((m) => ({
    default: m.AdminAuthorListPage,
  }))
);
const AdminPublisherListPage = lazy(() =>
  import('@/modules/catalog/pages/admin/AdminPublisherListPage').then((m) => ({
    default: m.AdminPublisherListPage,
  }))
);
const AdminOrderListPage = lazy(() =>
  import('@/modules/order/pages/admin/AdminOrderListPage').then((m) => ({
    default: m.AdminOrderListPage,
  }))
);
const AdminOrderDetailPage = lazy(() =>
  import('@/modules/order/pages/admin/AdminOrderDetailPage').then((m) => ({
    default: m.AdminOrderDetailPage,
  }))
);
const AdminVoucherListPage = lazy(() =>
  import('@/modules/order/pages/admin/AdminVoucherListPage').then((m) => ({
    default: m.AdminVoucherListPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('@/modules/order/pages/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);
const AdminCartListPage = lazy(() =>
  import('@/modules/cart/pages/admin/AdminCartListPage').then((m) => ({
    default: m.AdminCartListPage,
  }))
);
const AdminReviewListPage = lazy(() =>
  import('@/modules/review/pages/admin/AdminReviewListPage').then((m) => ({
    default: m.AdminReviewListPage,
  }))
);
const AdminSupplierListPage = lazy(() =>
  import('@/modules/inventory/pages/admin/AdminSupplierListPage').then((m) => ({
    default: m.AdminSupplierListPage,
  }))
);
const AdminStockReceiptListPage = lazy(() =>
  import('@/modules/inventory/pages/admin/AdminStockReceiptListPage').then((m) => ({
    default: m.AdminStockReceiptListPage,
  }))
);
const AdminBatchListPage = lazy(() =>
  import('@/modules/inventory/pages/admin/AdminBatchListPage').then((m) => ({
    default: m.AdminBatchListPage,
  }))
);
const AdminStockCardPage = lazy(() =>
  import('@/modules/inventory/pages/admin/AdminStockCardPage').then((m) => ({
    default: m.AdminStockCardPage,
  }))
);
const AdminLowStockPage = lazy(() =>
  import('@/modules/inventory/pages/admin/AdminLowStockPage').then((m) => ({
    default: m.AdminLowStockPage,
  }))
);
const AdminCustomerListPage = lazy(() =>
  import('@/modules/user/pages/admin/AdminCustomerListPage').then((m) => ({
    default: m.AdminCustomerListPage,
  }))
);
const AdminCustomerDetailPage = lazy(() =>
  import('@/modules/user/pages/admin/AdminCustomerDetailPage').then((m) => ({
    default: m.AdminCustomerDetailPage,
  }))
);
const AdminStaffListPage = lazy(() =>
  import('@/modules/user/pages/admin/AdminStaffListPage').then((m) => ({
    default: m.AdminStaffListPage,
  }))
);

const WishlistRouteWrapper: React.FC = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  if (isAuthenticated && user?.role === 'CUSTOMER') {
    return (
      <CustomerAccountLayout>
        <WishlistPage />
      </CustomerAccountLayout>
    );
  }
  return <WishlistPage />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Routes>
        {/* 1. Customer Public & Protected Routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BookCatalogPage />} />
          <Route path="/books/:slug" element={<BookDetailPage />} />
          <Route path="/authors" element={<AuthorListPage />} />
          <Route path="/authors/:slug" element={<AuthorDetailPage />} />
          <Route path="/publishers" element={<PublisherListPage />} />
          <Route path="/publishers/:slug" element={<PublisherDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistRouteWrapper />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route path="/payment/vnpay/return" element={<PaymentReturnPage />} />
          <Route path="/checkout/result" element={<PaymentReturnPage />} />

          {/* Unified Customer Account Workspace (/me/*) */}
          <Route
            path="/me"
            element={
              <ProtectedRoute>
                <CustomerAccountLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/me/profile" replace />} />
            <Route path="profile" element={<CustomerProfilePage />} />
            <Route path="orders" element={<OrderHistoryPage />} />
            <Route path="orders/:orderCode" element={<OrderDetailPage />} />
            <Route path="addresses" element={<AddressListPage />} />
            <Route path="reviews" element={<CustomerReviewsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* 2. Authentication Flow Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* 3. Administrative Portal Routes */}
        <Route
          path="/admin"
          element={
            <RoleBasedRoute allowedRoles={['STAFF', 'MANAGER', 'ADMIN']}>
              <AdminLayout />
            </RoleBasedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="books" element={<AdminBookListPage />} />
          <Route path="books/new" element={<AdminBookFormPage />} />
          <Route path="books/:id/edit" element={<AdminBookFormPage />} />
          <Route path="categories" element={<AdminCategoryListPage />} />
          <Route path="authors" element={<AdminAuthorListPage />} />
          <Route path="publishers" element={<AdminPublisherListPage />} />
          <Route path="orders" element={<AdminOrderListPage />} />
          <Route path="orders/:id" element={<AdminOrderDetailPage />} />
          <Route path="vouchers" element={<AdminVoucherListPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="carts" element={<AdminCartListPage />} />
          <Route path="reviews" element={<AdminReviewListPage />} />
          <Route path="inventory/suppliers" element={<AdminSupplierListPage />} />
          <Route path="inventory/receipts" element={<AdminStockReceiptListPage />} />
          <Route path="inventory/batches" element={<AdminBatchListPage />} />
          <Route path="inventory/stock-cards" element={<AdminStockCardPage />} />
          <Route path="inventory/low-stock" element={<AdminLowStockPage />} />
          <Route path="customers" element={<AdminCustomerListPage />} />
          <Route path="customers/:id" element={<AdminCustomerDetailPage />} />
          <Route path="staff" element={<AdminStaffListPage />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
