import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Truck, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import {
  useCartQuery,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
} from '../hooks/useCartQueries';
import { CartItemRow } from './CartItemRow';
import { CartSkeleton } from './CartSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { formatVND } from '@/core/utils/currency';

const FREE_SHIPPING_THRESHOLD = 300_000;

export const CartDrawer: React.FC = () => {
  const isOpen = useCartStore((state) => state.isDrawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const toggleSelectBook = useCartStore((state) => state.toggleSelectBook);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openLoginModal = useAuthModalStore((state) => state.openLoginModal);
  const navigate = useNavigate();

  const { data: cart, isLoading } = useCartQuery();
  const updateMutation = useUpdateCartItemMutation();
  const removeMutation = useRemoveCartItemMutation();

  const items = cart?.items || [];
  const subtotal = cart?.selectableSubtotal || 0;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShipPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCheckout = () => {
    if (!isAuthenticated) {
      openLoginModal({
        redirectUrl: '/checkout',
        title: 'Đăng nhập để thanh toán',
        subtitle: 'Vui lòng đăng nhập để tiếp tục thanh toán giỏ hàng của bạn',
        onSuccess: () => {
          closeDrawer();
          navigate('/checkout');
        },
      });
      return;
    }
    closeDrawer();
    navigate('/checkout');
  };

  const handleGoToCart = () => {
    closeDrawer();
    navigate('/cart');
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeDrawer}
      side="right"
      size="md"
      title={
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          <span>Giỏ hàng ({cart?.totalItems || 0})</span>
        </div>
      }
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-slate-600">
                Tạm tính ({cart?.selectedCount || 0}):
              </span>
              <span className="text-lg font-bold text-blue-600 tabular-nums">
                {formatVND(subtotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" onClick={handleGoToCart}>
                Xem giỏ hàng
              </Button>
              <Button
                variant="primary"
                onClick={handleCheckout}
                disabled={subtotal === 0}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Đặt hàng
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {/* Free Shipping Progress Bar */}
        {items.length > 0 && (
          <div
            className={`rounded-xl p-3 border text-xs space-y-2 ${
              remainingForFreeShip === 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-blue-50/70 border-blue-100 text-blue-900'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {remainingForFreeShip === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Đủ điều kiện miễn phí vận chuyển</span>
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Mua thêm{' '}
                    <strong className="tabular-nums">{formatVND(remainingForFreeShip)}</strong> để
                    được miễn phí vận chuyển
                  </span>
                </>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  remainingForFreeShip === 0 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${freeShipPercent}%` }}
              />
            </div>
          </div>
        )}

        {isLoading ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="w-6 h-6" />}
            title="Giỏ hàng trống"
            description="Bạn chưa thêm cuốn sách nào vào giỏ hàng."
            actionLabel="Xem kho sách"
            onAction={() => {
              closeDrawer();
              navigate('/books');
            }}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <CartItemRow
                key={item.bookId}
                item={item}
                onUpdateQuantity={(bookId, qty) =>
                  updateMutation.mutate({ bookId, payload: { quantity: qty } })
                }
                onRemove={(bookId) => removeMutation.mutate(bookId)}
                onToggleSelect={(bookId) => toggleSelectBook(bookId)}
                isUpdating={updateMutation.isPending || removeMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
};
