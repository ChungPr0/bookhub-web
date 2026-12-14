import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import {
  useCartQuery,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useRemoveCartItemsMutation,
  useClearCartMutation,
} from '../hooks/useCartQueries';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import { CartItemRow } from '../components/CartItemRow';
import { CartSkeleton } from '../components/CartSkeleton';
import { CheckoutStepper } from '@/modules/order/components/CheckoutStepper';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatVND } from '@/core/utils/currency';

const FREE_SHIPPING_THRESHOLD = 300_000;

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  const toggleSelectBook = useCartStore((state) => state.toggleSelectBook);
  const setAllSelected = useCartStore((state) => state.setAllSelected);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openLoginModal = useAuthModalStore((state) => state.openLoginModal);

  const { data: cart, isLoading } = useCartQuery();
  const updateMutation = useUpdateCartItemMutation();
  const removeMutation = useRemoveCartItemMutation();
  const removeBatchMutation = useRemoveCartItemsMutation();
  const clearMutation = useClearCartMutation();

  const items = cart?.items || [];
  const selectableItems = items.filter((i) => i.isSelectable);
  const selectableBookIds = selectableItems.map((i) => i.bookId);
  const selectedBookIds = cart?.selectedBookIds || [];
  const selectableSubtotal = cart?.selectableSubtotal || 0;
  const isAllSelected =
    selectableItems.length > 0 && selectableItems.every((i) => i.selected);

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - selectableSubtotal);
  const freeShipPercent = Math.min(
    100,
    Math.round((selectableSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <CheckoutStepper currentStep={1} />
        <CartSkeleton />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <CheckoutStepper currentStep={1} />
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title="Giỏ hàng trống"
          description="Khám phá kho sách BookHub và thêm cuốn sách bạn yêu thích vào giỏ hàng."
          actionLabel="Xem kho sách"
          onAction={() => navigate('/books')}
        />
      </div>
    );
  }

  const isMutating =
    updateMutation.isPending ||
    removeMutation.isPending ||
    removeBatchMutation.isPending ||
    clearMutation.isPending;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <CheckoutStepper currentStep={1} />

      <PageHeader
        title="Giỏ hàng"
        description={`${cart?.summary?.itemCount || items.length} đầu sách (${cart?.totalItems || 0} cuốn)`}
        actions={
          <>
            {selectedBookIds.length > 0 && (
              <Button
                variant="outline"
                onClick={() => removeBatchMutation.mutate(selectedBookIds)}
                isLoading={removeBatchMutation.isPending}
                leftIcon={<Trash2 className="w-4 h-4" />}
                className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"
              >
                Xóa ({selectedBookIds.length})
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => setIsClearConfirmOpen(true)}
              disabled={clearMutation.isPending}
              className="text-slate-600 hover:text-rose-600 hover:bg-rose-50"
            >
              Xóa tất cả
            </Button>
          </>
        }
      />

      {/* Warning if unavailable items exist */}
      {cart?.summary?.hasUnavailableItems && (
        <Alert variant="warning">
          Một số sách trong giỏ hàng hiện đã hết hàng, ngừng kinh doanh hoặc vượt quá tồn kho khả
          dụng. Vui lòng điều chỉnh hoặc bỏ chọn để tiếp tục đặt hàng.
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items List */}
        <Card className="lg:col-span-8 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs text-slate-600">
            <Checkbox
              checked={isAllSelected}
              disabled={selectableBookIds.length === 0 || isMutating}
              onChange={(e) => setAllSelected(e.target.checked, selectableBookIds)}
              label={`Chọn tất cả (${selectedBookIds.length}/${selectableItems.length})`}
            />
            <span className="hidden sm:inline text-slate-400">Đơn giá &amp; Số lượng</span>
          </div>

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
                isUpdating={isMutating}
              />
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              to="/books"
              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Tiếp tục chọn sách
            </Link>
          </div>
        </Card>

        {/* Sticky Order Summary Box */}
        <aside className="lg:col-span-4 lg:sticky lg:top-22">
          <Card className="p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Tóm tắt đơn hàng
            </h3>

            {/* Free Shipping Progress */}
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
                      Thêm{' '}
                      <strong className="tabular-nums">{formatVND(remainingForFreeShip)}</strong> để
                      miễn phí vận chuyển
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

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Đã chọn:</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {selectedBookIds.length} đầu sách
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tiền hàng:</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatVND(selectableSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển:</span>
                <span className="text-slate-500">Tính ở bước tiếp theo</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">
                Tạm tính ({selectedBookIds.length}):
              </span>
              <span className="text-xl font-bold text-blue-600 tabular-nums">
                {formatVND(selectableSubtotal)}
              </span>
            </div>

            <Button
              variant="primary"
              className="w-full"
              disabled={selectedBookIds.length === 0 || selectableSubtotal === 0}
              onClick={() => {
                if (!isAuthenticated) {
                  openLoginModal({
                    redirectUrl: '/checkout',
                    title: 'Đăng nhập để đặt hàng',
                    subtitle: 'Đăng nhập để tiếp tục bước thanh toán và vận chuyển',
                    onSuccess: () => navigate('/checkout'),
                  });
                  return;
                }
                navigate('/checkout');
              }}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Đặt hàng
            </Button>

            <p className="text-3xs text-slate-400 text-center leading-relaxed">
              Bằng việc tiếp tục, bạn đồng ý với Điều khoản Dịch vụ và Chính sách Đổi trả của
              BookHub.
            </p>
          </Card>
        </aside>
      </div>

      {/* Confirm Clear Cart Modal */}
      <ConfirmModal
        isOpen={isClearConfirmOpen}
        onClose={() => setIsClearConfirmOpen(false)}
        onConfirm={() => {
          clearMutation.mutate(undefined, {
            onSuccess: () => setIsClearConfirmOpen(false),
          });
        }}
        title="Xóa toàn bộ giỏ hàng"
        description="Bạn có chắc muốn xóa tất cả sách đang có trong giỏ hàng?"
        variant="destructive"
        confirmLabel="Xóa tất cả"
        isLoading={clearMutation.isPending}
      />
    </div>
  );
};
