import React, { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Loader2, ShieldCheck } from 'lucide-react';
import { useVnpayReturnQuery } from '../hooks/useOrderQueries';
import { CheckoutStepper } from '../components/CheckoutStepper';
import { formatVND } from '@/core/utils/currency';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export const PaymentReturnPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  const allParams = useMemo(() => {
    const record: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      record[key] = value;
    });
    return record;
  }, [searchParams]);

  const { data: verifyResult, isLoading, isError } = useVnpayReturnQuery(allParams);

  const amountStr = searchParams.get('vnp_Amount');
  const amount = amountStr ? Number(amountStr) / 100 : 0;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        <CheckoutStepper currentStep={3} />
        <Card className="max-w-md mx-auto my-10 p-8 text-center space-y-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Đang xác thực giao dịch VNPAY...</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Hệ thống đang kiểm tra chữ ký bảo mật từ cổng thanh toán, vui lòng không đóng trang.
          </p>
        </Card>
      </div>
    );
  }

  const isSuccess = !isError && verifyResult?.paymentResult === 'SUCCESS';
  const orderCode = verifyResult?.orderCode || searchParams.get('vnp_TxnRef') || '';
  const responseCode =
    verifyResult?.vnpResponseCode || searchParams.get('vnp_ResponseCode') || 'FAILED';
  const message =
    verifyResult?.message ||
    (isSuccess
      ? 'Cổng thanh toán VNPAY đã ghi nhận giao dịch của bạn thành công.'
      : 'Giao dịch bị từ chối, sai chữ ký bảo mật hoặc đã bị hủy.');

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <CheckoutStepper currentStep={3} />

      <Card className="max-w-md mx-auto p-6 sm:p-8 text-center space-y-6">
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto border ${
            isSuccess
              ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
              : 'bg-rose-50 border-rose-200 text-rose-600'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="w-8 h-8" />
          ) : (
            <XCircle className="w-8 h-8" />
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {isSuccess ? 'Thanh toán thành công' : 'Giao dịch không thành công'}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">{message}</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2.5 text-left">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Mã đơn hàng:</span>
            <span className="font-bold text-slate-900 font-mono">{orderCode || 'N/A'}</span>
          </div>
          {amount > 0 && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Số tiền:</span>
              <span className="font-bold text-blue-600 tabular-nums">{formatVND(amount)}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Phương thức:</span>
            <span className="font-semibold text-slate-800">Cổng thanh toán VNPAY</span>
          </div>
          <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
            <span className="text-slate-500">Mã kết quả:</span>
            <span className="font-mono font-semibold text-slate-700">{responseCode}</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          {orderCode && (
            <Link to={`/me/orders/${encodeURIComponent(orderCode)}`} className="block">
              <Button
                variant="primary"
                className="w-full"
                rightIcon={isSuccess ? <ArrowRight className="w-4 h-4" /> : undefined}
                leftIcon={!isSuccess ? <RotateCcw className="w-4 h-4" /> : undefined}
              >
                {isSuccess ? 'Xem đơn hàng' : 'Thanh toán lại'}
              </Button>
            </Link>
          )}

          <Link to="/" className="block">
            <Button variant="outline" className="w-full">
              Về trang chủ
            </Button>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-3xs text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Giao dịch đã được đối soát an toàn với BookHub</span>
        </div>
      </Card>
    </div>
  );
};
