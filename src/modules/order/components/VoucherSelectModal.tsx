import React from 'react';
import { Tag, Check, X, Ticket, Clock, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { AvailableVouchersResponse, VoucherDto } from '../types/order.types';
import { formatVND } from '@/core/utils/currency';
import { formatVNDate } from '@/core/utils/dateTime';

export interface VoucherSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  vouchersData?: AvailableVouchersResponse;
  selectedCode?: string | null;
  onSelect: (code: string | null) => void;
}

const formatDiscountStub = (voucher: VoucherDto): { main: string; sub?: string } => {
  if (voucher.discountType === 'PERCENTAGE') {
    return {
      main: `-${voucher.discountValue}%`,
      sub: voucher.maxDiscountAmount
        ? `Tối đa ${formatVND(voucher.maxDiscountAmount)}`
        : 'Giảm trực tiếp',
    };
  }
  const amount = voucher.discountValue;
  const compact =
    amount >= 1_000_000
      ? `${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}Tr`
      : amount >= 1_000
        ? `${Math.round(amount / 1_000)}K`
        : `${amount}đ`;
  return {
    main: `-${compact}`,
    sub: 'Giảm tiền mặt',
  };
};

export const VoucherSelectModal: React.FC<VoucherSelectModalProps> = ({
  isOpen,
  onClose,
  vouchersData,
  selectedCode,
  onSelect,
}) => {
  const usable = vouchersData?.usable || [];
  const unusable = vouchersData?.unusable || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Chọn Mã Giảm Giá BookHub"
      description="Áp dụng voucher để nhận ưu đãi tốt nhất cho đơn hàng của bạn"
    >
      <div className="space-y-5 max-h-[62vh] overflow-y-auto pr-1">
        {selectedCode && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs">
            <span className="text-blue-800 font-medium flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-blue-600 shrink-0" />
              Đang áp dụng mã <strong className="font-mono">{selectedCode}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                onClose();
              }}
              className="inline-flex items-center gap-1 text-rose-600 font-semibold hover:underline cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" /> Bỏ chọn
            </button>
          </div>
        )}

        {usable.length === 0 && unusable.length === 0 ? (
          <EmptyState
            icon={<Ticket className="w-6 h-6" />}
            title="Chưa có mã giảm giá nào"
            description="Hiện tại chưa có mã giảm giá khả dụng cho tài khoản của bạn."
          />
        ) : (
          <>
            {/* Usable Vouchers */}
            {usable.length > 0 && (
              <div className="space-y-3">
                <p className="text-2xs font-bold uppercase tracking-wider text-emerald-700">
                  Có thể áp dụng ngay ({usable.length})
                </p>
                {usable.map((v) => {
                  const isSelected = selectedCode === v.code;
                  const stub = formatDiscountStub(v);
                  return (
                    <div
                      key={v.code}
                      className={`group relative flex items-stretch rounded-xl border overflow-hidden transition-colors duration-150 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      {/* Ticket Left Stub */}
                      <div
                        className={`w-24 sm:w-28 shrink-0 flex flex-col items-center justify-center p-3 text-center border-r border-dashed ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        <span className="text-lg sm:text-xl font-black tracking-tight tabular-nums leading-none">
                          {stub.main}
                        </span>
                        {stub.sub && (
                          <span
                            className={`text-3xs font-medium mt-1.5 leading-tight line-clamp-2 ${
                              isSelected ? 'text-blue-100' : 'text-blue-600'
                            }`}
                          >
                            {stub.sub}
                          </span>
                        )}
                      </div>

                      {/* Ticket Right Body */}
                      <div className="flex-1 min-w-0 p-3.5 flex items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-2xs font-mono font-bold">
                              <Tag className="w-3 h-3 text-blue-600" />
                              {v.code}
                            </span>
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {v.name}
                            </span>
                          </div>

                          {v.description && (
                            <p className="text-2xs text-slate-500 line-clamp-1">{v.description}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-3xs text-slate-500 pt-0.5">
                            <span className="tabular-nums">
                              Đơn tối thiểu: <strong className="text-slate-700">{formatVND(v.minOrderAmount)}</strong>
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-slate-400">
                              <Clock className="w-3 h-3" /> HSD: {formatVNDate(v.expirationDate)}
                            </span>
                          </div>

                          {v.estimatedDiscount && v.estimatedDiscount > 0 ? (
                            <div className="pt-0.5">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-3xs font-bold tabular-nums">
                                Tiết kiệm {formatVND(v.estimatedDiscount)} cho đơn này
                              </span>
                            </div>
                          ) : null}
                        </div>

                        <Button
                          variant={isSelected ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => {
                            onSelect(v.code);
                            onClose();
                          }}
                          className="shrink-0"
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Đã chọn
                            </>
                          ) : (
                            'Áp dụng'
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Unusable Vouchers */}
            {unusable.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <p className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                  Chưa đủ điều kiện ({unusable.length})
                </p>
                {unusable.map((item) => {
                  const v = item.voucher;
                  const stub = formatDiscountStub(v);
                  return (
                    <div
                      key={v.code}
                      className="flex items-stretch rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden opacity-80"
                    >
                      <div className="w-24 sm:w-28 shrink-0 flex flex-col items-center justify-center p-3 text-center bg-slate-100 text-slate-600 border-r border-dashed border-slate-300">
                        <span className="text-lg sm:text-xl font-black tracking-tight tabular-nums leading-none">
                          {stub.main}
                        </span>
                        {stub.sub && (
                          <span className="text-3xs font-medium text-slate-500 mt-1.5 leading-tight line-clamp-2">
                            {stub.sub}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 p-3.5 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-2xs font-mono font-bold">
                            <Tag className="w-3 h-3 text-slate-400" />
                            {v.code}
                          </span>
                          <span className="text-xs font-bold text-slate-700 truncate">
                            {v.name}
                          </span>
                        </div>
                        <p className="text-3xs text-slate-400 tabular-nums">
                          Đơn tối thiểu: {formatVND(v.minOrderAmount)} • HSD:{' '}
                          {formatVNDate(v.expirationDate)}
                        </p>
                        <p className="text-2xs text-rose-600 font-medium flex items-center gap-1 pt-0.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.reasonMessage}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};
