import React from 'react';
import { Award, Zap, Shield, Crown, Check, Lock, Gift, Truck } from 'lucide-react';
import { formatVND } from '@/core/utils/currency';
import { MembershipTier } from '../types/user.types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/core/utils/cn';

export interface TierProgressBarProps {
  tier: MembershipTier | string;
  progressPercent: number;
  totalSpent: number;
  pointsToNextTier?: number;
  nextTier?: string | null;
  nextTierThreshold?: number;
}

interface TierMeta {
  key: MembershipTier;
  label: string;
  minSpent: number;
  multiplier: string;
  icon: React.ReactNode;
  benefits: { icon: React.ReactNode; text: string }[];
}

const TIERS: TierMeta[] = [
  {
    key: 'BRONZE',
    label: 'Hạng Đồng',
    minSpent: 0,
    multiplier: 'x1.0',
    icon: <Shield className="w-5 h-5 text-blue-600" />,
    benefits: [
      { icon: <Zap className="w-3.5 h-3.5" />, text: 'Tích lũy 1% giá trị đơn hàng' },
      { icon: <Gift className="w-3.5 h-3.5" />, text: 'Ưu đãi sách mới phát hành' },
    ],
  },
  {
    key: 'SILVER',
    label: 'Hạng Bạc',
    minSpent: 2000000,
    multiplier: 'x1.2',
    icon: <Award className="w-5 h-5 text-blue-600" />,
    benefits: [
      { icon: <Zap className="w-3.5 h-3.5" />, text: 'Tích lũy 1.2% (+20% điểm)' },
      { icon: <Gift className="w-3.5 h-3.5" />, text: 'Voucher mừng sinh nhật' },
    ],
  },
  {
    key: 'GOLD',
    label: 'Hạng Vàng',
    minSpent: 5000000,
    multiplier: 'x1.5',
    icon: <Crown className="w-5 h-5 text-blue-600" />,
    benefits: [
      { icon: <Zap className="w-3.5 h-3.5" />, text: 'Tích lũy 1.5% (+50% điểm)' },
      { icon: <Truck className="w-3.5 h-3.5" />, text: 'Voucher miễn phí vận chuyển' },
      { icon: <Gift className="w-3.5 h-3.5" />, text: 'Quà tặng sự kiện độc quyền' },
    ],
  },
];

const TIER_NAME_MAP: Record<string, string> = {
  BRONZE: 'Hạng Đồng',
  SILVER: 'Hạng Bạc',
  GOLD: 'Hạng Vàng',
};

export const TierProgressBar: React.FC<TierProgressBarProps> = ({
  tier,
  progressPercent,
  totalSpent,
  pointsToNextTier = 0,
  nextTier,
  nextTierThreshold,
}) => {
  const currentTierMeta = TIERS.find((t) => t.key === tier) || TIERS[0];
  const clampedProgress = Math.min(100, Math.max(0, progressPercent));
  const nextTierLabel = nextTier ? TIER_NAME_MAP[nextTier] || nextTier : null;

  return (
    <div className="space-y-5">
      {/* Summary Card (Clean Blue & White) */}
      <Card className="p-5 sm:p-6 bg-blue-50/60 border-blue-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-white border border-blue-200 flex items-center justify-center shrink-0">
              {currentTierMeta.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {currentTierMeta.label}
                </h3>
                <Badge variant="info" size="sm">
                  {currentTierMeta.multiplier} điểm
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Chi tiêu tích lũy:{' '}
                <strong className="text-slate-900 font-mono">{formatVND(totalSpent)}</strong>
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 block">Tiến độ</span>
            <span className="text-xl font-bold font-mono text-blue-600">{clampedProgress}%</span>
          </div>
        </div>

        {/* Flat Blue Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-2.5 rounded-full bg-white border border-blue-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-600">
            <span className="font-mono">{formatVND(totalSpent)}</span>
            {nextTierLabel ? (
              <span>
                Mục tiêu {nextTierLabel}:{' '}
                <strong className="text-slate-900 font-mono">
                  {nextTierThreshold ? formatVND(nextTierThreshold) : ''}
                </strong>
              </span>
            ) : (
              <span className="text-blue-700 font-semibold">Hạng cao nhất</span>
            )}
          </div>
        </div>

        {nextTierLabel && pointsToNextTier > 0 && (
          <div className="px-3.5 py-2.5 rounded-lg bg-white border border-blue-100 text-xs text-slate-700">
            Chi tiêu thêm{' '}
            <strong className="text-blue-600 font-mono">{formatVND(pointsToNextTier)}</strong> để
            lên <strong>{nextTierLabel}</strong>.
          </div>
        )}
      </Card>

      {/* Benefits Roadmap */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">Quyền lợi hạng thẻ</h4>
          <span className="text-xs text-slate-500">1 điểm = 100 ₫</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {TIERS.map((t) => {
            const isCurrent = t.key === tier;
            const isReached = totalSpent >= t.minSpent;

            return (
              <Card
                key={t.key}
                className={cn(
                  'p-4 flex flex-col justify-between',
                  isCurrent && 'border-blue-600 bg-blue-50/20',
                  !isCurrent && !isReached && 'bg-slate-50/70'
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                      {t.icon}
                    </div>
                    {isCurrent ? (
                      <Badge variant="info">
                        <Check className="w-3 h-3" /> Đang đạt
                      </Badge>
                    ) : isReached ? (
                      <Badge variant="success">
                        <Check className="w-3 h-3" /> Đã mở
                      </Badge>
                    ) : (
                      <Badge variant="default">
                        <Lock className="w-3 h-3" /> Chưa mở
                      </Badge>
                    )}
                  </div>

                  <h5 className="text-sm font-bold text-slate-900">{t.label}</h5>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    {t.minSpent === 0 ? 'Dưới 2.000.000 ₫' : `Từ ${formatVND(t.minSpent)}`}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                    {t.benefits.map((b, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="text-blue-600 mt-0.5 shrink-0">{b.icon}</span>
                        <span>{b.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500 flex justify-between items-center">
                  <span>Hệ số điểm</span>
                  <span className="font-mono font-bold text-slate-900">{t.multiplier}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
