import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Heart,
  ShoppingBag,
  User,
  LogOut,
  MapPin,
  ClipboardList,
  Star,
  ShieldCheck,
  Home,
  Compass,
  Menu,
  Truck,
  ChevronDown,
  Users,
  Building2,
} from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthMutations } from '@/modules/auth/hooks/useAuthMutations';
import { useCartStore } from '@/modules/cart/store/useCartStore';
import { useCartQuery, useWishlistQuery } from '@/modules/cart/hooks/useCartQueries';
import { useCategoryTreeQuery } from '@/modules/catalog/hooks/useCatalogQueries';
import { CategoryMegaMenu } from '@/modules/catalog/components/CategoryMegaMenu';
import { SearchAutocomplete } from '@/modules/catalog/components/SearchAutocomplete';
import { CartDrawer } from '@/modules/cart/components/CartDrawer';
import { AuthModal } from '@/modules/auth/components/AuthModal';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Drawer } from '@/components/ui/Drawer';
import { maskPhone } from '@/core/utils/masking';
import { cn } from '@/core/utils/cn';

const CURRENT_YEAR = new Date().getFullYear();

export const CustomerLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { logoutMutation } = useAuthMutations();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const openCartDrawer = useCartStore((state) => state.openDrawer);
  const openModal = useAuthModalStore((state) => state.openModal);
  const { data: cart } = useCartQuery();
  const { data: wishlistData } = useWishlistQuery();
  const { data: categories = [] } = useCategoryTreeQuery();

  const totalCartItems = cart?.totalItems || 0;
  const totalWishlistItems =
    wishlistData?.page?.totalElements ?? wishlistData?.items?.length ?? 0;

  useEffect(() => {
    if (!isUserMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isUserMenuOpen]);

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/'),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top Info Bar (Light Blue) */}
      <div className="bg-blue-50 text-blue-800 text-xs border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">
              Miễn phí giao hàng đơn từ <strong className="font-semibold">300.000 ₫</strong>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0 font-medium">
            <Link to="/authors" className="hover:text-blue-600 transition-colors duration-150">
              Tác giả
            </Link>
            <Link to="/publishers" className="hover:text-blue-600 transition-colors duration-150">
              Nhà xuất bản
            </Link>
            <Link to="/me/orders" className="hover:text-blue-600 transition-colors duration-150">
              Đơn hàng
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden -ml-1.5"
              aria-label="Mở danh mục"
            >
              <Menu className="w-5 h-5" />
            </Button>

            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-blue-600 text-white rounded-lg flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <span className="text-base font-bold tracking-tight text-slate-900 leading-none block">
                  BookHub
                </span>
                <span className="text-3xs font-semibold text-blue-600 mt-0.5 block">
                  Nhà sách trực tuyến
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Mega Menu & Search */}
          <div className="flex-1 max-w-2xl flex items-center gap-2.5">
            <CategoryMegaMenu />
            <div className="flex-1 min-w-0">
              <SearchAutocomplete />
            </div>
          </div>

          {/* Quick Actions & User Dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Wishlist */}
            <Link to="/wishlist" className="hidden sm:inline-flex">
              <Button variant="ghost" size="icon" className="relative" aria-label="Sách yêu thích">
                <Heart className="w-5 h-5" />
                {totalWishlistItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-blue-600 text-white text-3xs font-bold tabular-nums flex items-center justify-center">
                    {totalWishlistItems}
                  </span>
                )}
              </Button>
            </Link>

            {/* Cart Drawer Trigger */}
            <Button
              variant="ghost"
              size="icon"
              onClick={openCartDrawer}
              className="relative"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-blue-600 text-white text-3xs font-bold tabular-nums flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </Button>

            {/* Profile Dropdown / Auth CTA */}
            {isAuthenticated && user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className={cn(
                    'h-10 flex items-center gap-2 pl-1.5 pr-2.5 rounded-lg border transition-colors duration-150 cursor-pointer',
                    isUserMenuOpen
                      ? 'bg-blue-50 border-blue-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  )}
                  aria-expanded={isUserMenuOpen}
                  aria-label="Menu tài khoản"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : user.fullName ? (
                      user.fullName.charAt(0).toUpperCase()
                    ) : (
                      'U'
                    )}
                  </div>
                  <div className="hidden md:block text-left max-w-[110px]">
                    <p className="text-xs font-semibold text-slate-800 truncate leading-tight">
                      {user.fullName}
                    </p>
                    <p className="text-3xs text-slate-400 font-mono leading-tight">
                      {maskPhone(user.phone)}
                    </p>
                  </div>
                  <ChevronDown className="hidden md:block w-3.5 h-3.5 text-slate-400" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                      <div className="mt-1">
                        <Badge variant="info" size="sm">
                          {user.role}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-0.5 text-xs font-medium text-slate-700">
                      {user.role === 'CUSTOMER' && (
                        <>
                          <Link
                            to="/me/profile"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                          >
                            <User className="w-4 h-4 text-slate-400" />
                            <span>Hồ sơ</span>
                          </Link>
                          <Link
                            to="/me/orders"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                          >
                            <ClipboardList className="w-4 h-4 text-slate-400" />
                            <span>Đơn hàng</span>
                          </Link>
                          <Link
                            to="/me/addresses"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                          >
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <span>Địa chỉ</span>
                          </Link>
                          <Link
                            to="/me/reviews"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                          >
                            <Star className="w-4 h-4 text-slate-400" />
                            <span>Đánh giá</span>
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                          >
                            <Heart className="w-4 h-4 text-slate-400" />
                            <span>Yêu thích</span>
                          </Link>
                        </>
                      )}

                      {user.role !== 'CUSTOMER' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-blue-600 font-semibold hover:bg-blue-50 transition-colors duration-150"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Trang quản trị</span>
                        </Link>
                      )}

                      <div className="pt-1 mt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={logoutMutation.isPending}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors duration-150 cursor-pointer text-left disabled:opacity-50"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => openModal({ mode: 'login' })}>
                  Đăng nhập
                </Button>
                <Button
                  variant="primary"
                  className="hidden sm:inline-flex"
                  onClick={() => openModal({ mode: 'register' })}
                >
                  Đăng ký
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full">
        <Outlet />
      </main>

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        side="left"
        size="sm"
        title={
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>BookHub</span>
          </div>
        }
      >
        <div className="space-y-5 text-sm">
          <div className="space-y-1">
            <p className="px-2 pb-1 text-2xs font-semibold uppercase tracking-wider text-slate-400">
              Điều hướng
            </p>
            <Link
              to="/books"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 h-10 rounded-lg font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700"
            >
              <Compass className="w-4 h-4 text-blue-600" /> Tất cả sách
            </Link>
            <Link
              to="/authors"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 h-10 rounded-lg font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700"
            >
              <Users className="w-4 h-4 text-blue-600" /> Tác giả
            </Link>
            <Link
              to="/publishers"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 h-10 rounded-lg font-medium text-slate-800 hover:bg-blue-50 hover:text-blue-700"
            >
              <Building2 className="w-4 h-4 text-blue-600" /> Nhà xuất bản
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="space-y-1 border-t border-slate-200 pt-4">
              <p className="px-2 pb-1 text-2xs font-semibold uppercase tracking-wider text-slate-400">
                Danh mục
              </p>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/books?categorySlug=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 h-9 rounded-lg text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                >
                  <span className="truncate">{cat.name}</span>
                  {cat.bookCount > 0 && (
                    <span className="text-2xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 tabular-nums">
                      {cat.bookCount}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </Drawer>

      {/* Cart Slide-over & Auth Modal */}
      <CartDrawer />
      <AuthModal />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-3 py-1.5 grid grid-cols-5 items-center"
      >
        <Link
          to="/"
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors duration-150',
            location.pathname === '/' ? 'text-blue-600 font-semibold' : 'text-slate-500'
          )}
        >
          <Home className="w-5 h-5" />
          <span className="text-3xs">Trang chủ</span>
        </Link>
        <Link
          to="/books"
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors duration-150',
            location.pathname.startsWith('/books') ? 'text-blue-600 font-semibold' : 'text-slate-500'
          )}
        >
          <Compass className="w-5 h-5" />
          <span className="text-3xs">Kho sách</span>
        </Link>
        <button
          type="button"
          onClick={openCartDrawer}
          className="flex flex-col items-center gap-0.5 py-1 text-slate-500 hover:text-blue-600 relative cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalCartItems > 0 && (
              <span className="absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-3xs font-bold tabular-nums flex items-center justify-center">
                {totalCartItems}
              </span>
            )}
          </div>
          <span className="text-3xs">Giỏ hàng</span>
        </button>
        <Link
          to="/wishlist"
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors duration-150',
            location.pathname === '/wishlist' ? 'text-blue-600 font-semibold' : 'text-slate-500'
          )}
        >
          <Heart className="w-5 h-5" />
          <span className="text-3xs">Yêu thích</span>
        </Link>
        {isAuthenticated ? (
          <Link
            to={user && user.role !== 'CUSTOMER' ? '/admin/dashboard' : '/me/profile'}
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors duration-150',
              location.pathname.startsWith('/me') ? 'text-blue-600 font-semibold' : 'text-slate-500'
            )}
          >
            <User className="w-5 h-5" />
            <span className="text-3xs">Tài khoản</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => openModal({ mode: 'login' })}
            className="flex flex-col items-center gap-0.5 py-1 text-slate-500 hover:text-blue-600 cursor-pointer"
          >
            <User className="w-5 h-5" />
            <span className="text-3xs">Đăng nhập</span>
          </button>
        )}
      </nav>

      {/* Clean White Footer */}
      <footer className="border-t border-slate-200 bg-white mt-10 pb-16 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs text-slate-500">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <span>BookHub</span>
            </div>
            <p className="leading-relaxed">
              Nhà sách trực tuyến cung cấp sách bản quyền chính hãng từ các nhà xuất bản uy tín.
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-slate-900 text-xs">Khám phá</h5>
            <ul className="space-y-1.5">
              <li>
                <Link to="/books?sort=soldCount,desc" className="hover:text-blue-600 transition-colors">
                  Sách bán chạy
                </Link>
              </li>
              <li>
                <Link to="/books?sort=createdAt,desc" className="hover:text-blue-600 transition-colors">
                  Sách mới
                </Link>
              </li>
              <li>
                <Link to="/authors" className="hover:text-blue-600 transition-colors">
                  Tác giả
                </Link>
              </li>
              <li>
                <Link to="/publishers" className="hover:text-blue-600 transition-colors">
                  Nhà xuất bản
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-slate-900 text-xs">Hỗ trợ</h5>
            <ul className="space-y-1.5">
              <li>
                Hotline: <strong className="text-slate-700">1900 6868</strong>
              </li>
              <li>Email: hotro@bookhub.online</li>
              <li>Đổi trả trong 7 ngày</li>
              <li>Tích điểm thành viên</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-slate-900 text-xs">Thanh toán</h5>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge variant="outline">VNPAY</Badge>
              <Badge variant="outline">Chuyển khoản</Badge>
              <Badge variant="outline">COD</Badge>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4 text-center text-2xs text-slate-400">
          BookHub &copy; {CURRENT_YEAR}
        </div>
      </footer>
    </div>
  );
};
