import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Tag,
  CreditCard,
  Truck,
  ShieldCheck,
  Coins,
  ArrowRight,
  AlertTriangle,
  Copy,
  Check,
  Building2,
  Banknote,
  QrCode,
  ShoppingBag,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { useCartQuery } from '@/modules/cart/hooks/useCartQueries';
import { useUserAddressesQuery } from '@/modules/user/hooks/useUserQueries';
import {
  useAvailableVouchersQuery,
  useCheckoutPreviewQuery,
  useCreateOrderMutation,
  usePaymentMethodsQuery,
} from '../hooks/useOrderQueries';
import { VoucherSelectModal } from '../components/VoucherSelectModal';
import { PriceSlippageModal } from '../components/PriceSlippageModal';
import { CheckoutStepper } from '../components/CheckoutStepper';
import { BankTransferInstructionDto, PaymentMethodCode } from '../types/order.types';
import { formatVND } from '@/core/utils/currency';
import { maskPhone } from '@/core/utils/masking';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ApiErrorResponse } from '@/core/types/api.types';
import { toast } from 'sonner';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

const renderPaymentMethodIcon = (code: PaymentMethodCode) => {
  switch (code) {
    case 'COD':
      return <Banknote className="w-5 h-5 text-emerald-600" />;
    case 'VNPAY':
      return <QrCode className="w-5 h-5 text-blue-600" />;
    case 'BANK_TRANSFER':
      return <Building2 className="w-5 h-5 text-blue-600" />;
    default:
      return <CreditCard className="w-5 h-5 text-slate-600" />;
  }
};

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedAddressId, setSelectedAddressId] = useState<number | undefined>();
  const [selectedVoucherCode, setSelectedVoucherCode] = useState<string | null>(null);
  const [pointsToUse, setPointsToUse] = useState<number>(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodCode>('COD');
  const [note, setNote] = useState('');
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [isSlippageModalOpen, setIsSlippageModalOpen] = useState(false);
  const [bankTransferModal, setBankTransferModal] = useState<{
    orderCode: string;
    instruction: BankTransferInstructionDto;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Tự động kiểm tra trạng thái thanh toán mỗi 3 giây khi đang mở QR chuyển khoản (SePay Webhook)
  const { data: polledOrder } = useQuery({
    queryKey: ['orders', 'poll', bankTransferModal?.orderCode],
    queryFn: () => orderApi.getOrderDetail(bankTransferModal!.orderCode),
    enabled: Boolean(bankTransferModal?.orderCode),
    refetchInterval: (query) => (query.state.data?.paymentStatus === 'PAID' ? false : 3000),
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (bankTransferModal && polledOrder?.paymentStatus === 'PAID') {
      toast.success('Đã nhận chuyển khoản thành công! Đơn hàng đã được xác nhận.');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      navigate(`/me/orders/${bankTransferModal.orderCode}`, { replace: true });
    }
  }, [bankTransferModal, polledOrder?.paymentStatus, navigate, queryClient]);

  // Queries
  const { data: cart, isLoading: isLoadingCart } = useCartQuery();
  const { data: addresses = [], isLoading: isLoadingAddresses } = useUserAddressesQuery();
  const { data: paymentMethods = [] } = usePaymentMethodsQuery();

  const selectedItems = (cart?.items || []).filter((i) => i.selected && i.isSelectable);
  const selectedBookIds = selectedItems.map((i) => i.bookId);
  const itemsSubtotal = selectedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  const effectiveAddressId =
    selectedAddressId ?? (addresses.find((a) => a.isDefault)?.id || addresses[0]?.id);

  const { data: vouchersData } = useAvailableVouchersQuery(
    itemsSubtotal > 0 ? itemsSubtotal : undefined,
    selectedBookIds.length > 0
  );

  const {
    data: preview,
    isLoading: isLoadingPreview,
    refetch: refetchPreview,
  } = useCheckoutPreviewQuery(
    {
      bookIds: selectedBookIds,
      addressId: effectiveAddressId,
      voucherCode: selectedVoucherCode,
      pointsToUse,
    },
    selectedBookIds.length > 0
  );

  const createOrderMutation = useCreateOrderMutation();

  const activePaymentMethods =
    paymentMethods.length > 0
      ? paymentMethods.filter((pm) => pm.isActive)
      : [
          {
            id: 1,
            code: 'COD' as PaymentMethodCode,
            name: 'Thanh toán khi nhận hàng (COD)',
            description: 'Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng.',
            isActive: true,
            sortOrder: 1,
          },
          {
            id: 2,
            code: 'VNPAY' as PaymentMethodCode,
            name: 'Thanh toán trực tuyến VNPAY-QR',
            description: 'Thanh toán qua ví VNPAY, ứng dụng ngân hàng hoặc thẻ ATM/Visa.',
            isActive: true,
            sortOrder: 2,
          },
          {
            id: 3,
            code: 'BANK_TRANSFER' as PaymentMethodCode,
            name: 'Chuyển khoản ngân hàng 24/7',
            description: 'Chuyển khoản qua mã VietQR tự động điền nội dung.',
            isActive: true,
            sortOrder: 3,
          },
        ];

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(label);
    toast.success(`Đã sao chép ${label}`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handlePlaceOrder = () => {
    if (selectedBookIds.length === 0) {
      toast.error('Vui lòng chọn ít nhất một cuốn sách trong giỏ hàng');
      return;
    }

    if (!effectiveAddressId) {
      toast.error('Vui lòng chọn hoặc thêm địa chỉ nhận hàng');
      return;
    }

    if (!preview?.pricing) {
      toast.error('Đang cập nhật bảng tính đơn hàng, vui lòng chờ giây lát');
      return;
    }

    createOrderMutation.mutate(
      {
        bookIds: selectedBookIds,
        addressId: effectiveAddressId,
        paymentMethod: selectedPaymentMethod,
        voucherCode: selectedVoucherCode,
        pointsToUse,
        note: note.trim() || undefined,
        expectedFinalAmount: preview.pricing.finalAmount,
      },
      {
        onSuccess: (data) => {
          if (data.paymentUrl) {
            return;
          }
          if (data.bankTransferInstruction) {
            setBankTransferModal({
              orderCode: data.order.orderCode,
              instruction: data.bankTransferInstruction,
            });
            return;
          }
          navigate(`/me/orders/${data.order.orderCode}`, { replace: true });
        },
        onError: (err: unknown) => {
          const error = err as ApiErrorResponse;
          if (error?.code === 'PRICE_CHANGED') {
            setIsSlippageModalOpen(true);
          } else {
            toast.error(error?.message || 'Đặt hàng không thành công. Vui lòng thử lại.');
          }
        },
      }
    );
  };

  if (isLoadingCart) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 py-4">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-52 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (selectedItems.length === 0 && !bankTransferModal) {
    return (
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <CheckoutStepper currentStep={2} />
        <EmptyState
          title="Chưa có sản phẩm nào được chọn để thanh toán"
          description="Vui lòng quay lại giỏ hàng và chọn các đầu sách còn hàng muốn đặt mua."
          actionLabel="Quay lại giỏ hàng"
          onAction={() => navigate('/cart')}
        />
      </div>
    );
  }

  const pricing = preview?.pricing;
  const pointsInfo = preview?.points;
  const maxRedeemable = pointsInfo?.maxRedeemable ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* 3-Step Checkout Progress */}
      <CheckoutStepper currentStep={bankTransferModal ? 3 : 2} />

      <PageHeader
        title="Thanh toán đơn hàng"
        description="Kiểm tra địa chỉ nhận hàng, áp dụng ưu đãi và xác nhận đơn hàng của bạn"
        actions={
          <Link to="/cart" className="text-xs font-semibold text-blue-600 hover:underline">
            ← Quay lại giỏ hàng
          </Link>
        }
      />

      {/* Warnings from Preview */}
      {preview?.warnings && preview.warnings.length > 0 && (
        <Alert variant="warning" icon={<AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />}>
          <div className="space-y-1">
            {preview.warnings.map((w, idx) => (
              <p key={idx}>{w}</p>
            ))}
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Shipping Address */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </span>
                Địa chỉ nhận hàng
              </h3>
              <Link
                to="/me/addresses"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Quản lý địa chỉ
              </Link>
            </div>

            {isLoadingAddresses ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-6 space-y-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-500">
                  Bạn chưa có địa chỉ giao hàng nào. Vui lòng thêm địa chỉ để đặt hàng.
                </p>
                <Button onClick={() => navigate('/me/addresses')}>
                  Thêm địa chỉ mới
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const isSelected = effectiveAddressId === addr.id;
                  const fullAddr =
                    addr.fullAddress ||
                    [addr.detailAddress, addr.ward, addr.district, addr.province]
                      .filter(Boolean)
                      .join(', ');
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`relative text-left p-4 rounded-xl border-2 transition-colors duration-150 cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {addr.receiverName}
                          </span>
                          {addr.isDefault && (
                            <Badge variant="info" size="sm">
                              Mặc định
                            </Badge>
                          )}
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </span>
                      </div>
                      <p className="text-2xs font-mono text-slate-500 tabular-nums">
                        {maskPhone(addr.receiverPhone)}
                      </p>
                      <p className="text-2xs text-slate-600 line-clamp-2 leading-relaxed">
                        {fullAddr}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* 2. Order Items */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3.5">
              <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </span>
              Sản phẩm đặt mua ({selectedItems.length} đầu sách)
            </h3>

            <div className="divide-y divide-slate-100">
              {selectedItems.map((item) => (
                <div key={item.bookId} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.thumbnailUrl || FALLBACK_IMAGE}
                      alt={item.title}
                      className="w-12 h-16 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-50"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <h5 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                        {item.title}
                      </h5>
                      <p className="text-2xs text-slate-500 tabular-nums">
                        {formatVND(item.salePrice)} × <strong className="text-slate-700">{item.quantity}</strong>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 shrink-0 tabular-nums">
                    {formatVND(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* 3. Payment Method */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3.5">
              <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </span>
              Phương thức thanh toán
            </h3>

            <div className="space-y-3">
              {activePaymentMethods.map((pm) => {
                const isSelected = selectedPaymentMethod === pm.code;
                return (
                  <label
                    key={pm.code}
                    className={`flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.code}
                      checked={isSelected}
                      onChange={() => setSelectedPaymentMethod(pm.code)}
                      className="mt-1.5 accent-blue-600 cursor-pointer"
                    />
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      {renderPaymentMethodIcon(pm.code)}
                    </div>
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900">{pm.name}</div>
                      {pm.description && (
                        <p className="text-2xs text-slate-500 leading-relaxed">{pm.description}</p>
                      )}
                      {isSelected && pm.bankInfo && (
                        <div className="mt-2.5 p-3 rounded-lg bg-white border border-blue-200 text-2xs text-slate-600 space-y-1">
                          <div className="font-semibold text-blue-700 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5" /> {pm.bankInfo.bankName}
                          </div>
                          <div>
                            STK:{' '}
                            <strong className="font-mono text-slate-900">
                              {pm.bankInfo.accountNumber}
                            </strong>{' '}
                            — {pm.bankInfo.accountName}
                          </div>
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>

          {/* 4. Order Note */}
          <Card className="p-5 space-y-3">
            <label
              htmlFor="checkout-note"
              className="text-sm font-bold text-slate-900 flex items-center gap-2"
            >
              <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </span>
              Ghi chú đơn hàng <span className="text-xs font-normal text-slate-400">(tùy chọn)</span>
            </label>
            <Textarea
              id="checkout-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
            />
          </Card>
        </div>

        {/* Right Column: Voucher, Points & Summary */}
        <div className="lg:col-span-4 space-y-4 sticky top-24">
          {/* Voucher & Points Box */}
          <Card className="p-5 space-y-4">
            {/* Voucher Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-blue-600" /> Mã giảm giá
                </span>
                <button
                  type="button"
                  onClick={() => setIsVoucherModalOpen(true)}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  {selectedVoucherCode ? 'Đổi mã' : 'Chọn mã'}
                </button>
              </div>
              {selectedVoucherCode ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                  <span className="font-mono font-bold text-emerald-700">
                    {selectedVoucherCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedVoucherCode(null)}
                    className="text-rose-600 text-2xs font-semibold hover:underline cursor-pointer"
                  >
                    Gỡ mã
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsVoucherModalOpen(true)}
                  className="w-full text-left px-3 py-2.5 rounded-lg border border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/30 transition-colors duration-150 cursor-pointer"
                >
                  <p className="text-2xs text-slate-500">
                    {vouchersData?.usable?.length
                      ? `Có ${vouchersData.usable.length} mã giảm giá áp dụng được →`
                      : 'Nhấn để xem mã giảm giá khả dụng'}
                  </p>
                </button>
              )}
              {preview?.voucherResult &&
                !preview.voucherResult.applied &&
                preview.voucherResult.errorMessage && (
                  <p className="text-2xs text-rose-600 font-medium">
                    {preview.voucherResult.errorMessage}
                  </p>
                )}
            </div>

            {/* Reward Points Redemption */}
            <div className="pt-3.5 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-500" /> Điểm thưởng BookHub
                </span>
                <span className="text-2xs font-mono text-slate-500 tabular-nums">
                  Có {(pointsInfo?.available ?? 0).toLocaleString('vi-VN')} điểm
                </span>
              </div>

              {maxRedeemable > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        min={0}
                        max={maxRedeemable}
                        value={pointsToUse}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            Math.min(maxRedeemable, Number(e.target.value) || 0)
                          );
                          setPointsToUse(val);
                        }}
                        className="font-mono tabular-nums"
                        placeholder="Số điểm muốn dùng"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="shrink-0"
                      onClick={() =>
                        setPointsToUse(pointsToUse === maxRedeemable ? 0 : maxRedeemable)
                      }
                    >
                      {pointsToUse === maxRedeemable ? 'Bỏ dùng' : 'Dùng hết'}
                    </Button>
                  </div>
                  {pointsInfo?.pointValue ? (
                    <p className="text-3xs text-slate-400 tabular-nums">
                      1 điểm = {formatVND(pointsInfo.pointValue)} (tối đa{' '}
                      {maxRedeemable.toLocaleString('vi-VN')} điểm)
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="text-2xs text-slate-400">
                  Bạn chưa có điểm thưởng khả dụng cho đơn này.
                </p>
              )}
            </div>
          </Card>

          {/* Pricing Breakdown Card */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Chi tiết thanh toán
            </h3>

            {isLoadingPreview || !pricing ? (
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-7 w-1/2 mt-2" />
              </div>
            ) : (
              <>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Tiền hàng ({selectedItems.length} đầu sách):</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatVND(pricing.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-400" /> Phí vận chuyển:
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {pricing.shippingFee === 0 ? (
                        <span className="text-emerald-600">Miễn phí</span>
                      ) : (
                        formatVND(pricing.shippingFee)
                      )}
                    </span>
                  </div>
                  {pricing.voucherDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Giảm giá voucher:</span>
                      <span className="font-semibold tabular-nums">
                        -{formatVND(pricing.voucherDiscount)}
                      </span>
                    </div>
                  )}
                  {pricing.pointsDiscount > 0 && (
                    <div className="flex justify-between text-amber-700">
                      <span>Quy đổi điểm ({pricing.pointsUsed} điểm):</span>
                      <span className="font-semibold tabular-nums">
                        -{formatVND(pricing.pointsDiscount)}
                      </span>
                    </div>
                  )}
                </div>

                {pricing.amountToFreeShipping && pricing.amountToFreeShipping > 0 ? (
                  <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-2xs text-blue-700 tabular-nums">
                    Mua thêm <strong>{formatVND(pricing.amountToFreeShipping)}</strong> để được{' '}
                    <strong>Miễn phí vận chuyển</strong>!
                  </div>
                ) : null}

                <div className="pt-3.5 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-slate-900">Tổng thanh toán:</span>
                  <span className="text-2xl font-black text-blue-600 tabular-nums">
                    {formatVND(pricing.finalAmount)}
                  </span>
                </div>

                {pointsInfo && pointsInfo.estimatedEarn > 0 && (
                  <p className="text-2xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg font-medium tabular-nums">
                    Nhận dự kiến +{pointsInfo.estimatedEarn} điểm thưởng sau khi hoàn tất đơn hàng
                  </p>
                )}

                <Button
                  variant="primary"
                  className="w-full"
                  isLoading={createOrderMutation.isPending}
                  disabled={!effectiveAddressId || isLoadingPreview}
                  onClick={handlePlaceOrder}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Đặt hàng ngay
                </Button>

                <div className="flex items-center justify-center gap-1.5 text-3xs text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Bảo vệ chống trượt giá &amp; thanh toán an toàn</span>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Voucher Modal */}
      <VoucherSelectModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        vouchersData={vouchersData}
        selectedCode={selectedVoucherCode}
        onSelect={(code) => setSelectedVoucherCode(code)}
      />

      {/* Price Slippage Modal (PRICE_CHANGED) */}
      <PriceSlippageModal
        isOpen={isSlippageModalOpen}
        onClose={() => setIsSlippageModalOpen(false)}
        onConfirmRefresh={() => refetchPreview()}
      />

      {/* Bank Transfer Instruction Modal */}
      <Modal
        isOpen={Boolean(bankTransferModal)}
        onClose={() => {
          if (bankTransferModal) {
            navigate(`/me/orders/${bankTransferModal.orderCode}`, { replace: true });
          }
        }}
        title="Hướng Dẫn Chuyển Khoản Ngân Hàng"
        description={`Đơn hàng ${bankTransferModal?.orderCode || ''} đã được tạo thành công. Vui lòng chuyển khoản đúng thông tin bên dưới.`}
        maxWidth="md"
      >
        {bankTransferModal && (
          <div className="space-y-4 text-xs">
            {bankTransferModal.instruction.qrCodeUrl && (
              <div className="flex justify-center p-3 bg-slate-50 rounded-xl border border-slate-200">
                <img
                  src={bankTransferModal.instruction.qrCodeUrl}
                  alt="VietQR thanh toán"
                  className="w-48 h-48 object-contain"
                />
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Ngân hàng:</span>
                <span className="font-bold text-slate-900">
                  {bankTransferModal.instruction.bankName}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-500">Số tài khoản:</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('số tài khoản', bankTransferModal.instruction.accountNumber)
                  }
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  <span>{bankTransferModal.instruction.accountNumber}</span>
                  {copiedField === 'số tài khoản' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Chủ tài khoản:</span>
                <span className="font-bold text-slate-900">
                  {bankTransferModal.instruction.accountName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Số tiền chính xác:</span>
                <span className="font-black text-blue-600 tabular-nums">
                  {formatVND(bankTransferModal.instruction.amount)}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 pt-1.5 border-t border-slate-200">
                <span className="text-slate-500">Nội dung CK:</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('nội dung chuyển khoản', bankTransferModal.instruction.transferContent)
                  }
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  <span>{bankTransferModal.instruction.transferContent}</span>
                  {copiedField === 'nội dung chuyển khoản' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-medium">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Đang chờ xác nhận chuyển khoản tự động...</span>
            </div>

            <Button
              variant="primary"
              className="w-full"
              onClick={() =>
                navigate(`/me/orders/${bankTransferModal.orderCode}`, { replace: true })
              }
            >
              Xem đơn hàng
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
