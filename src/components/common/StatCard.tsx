import React from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/core/utils/cn';

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  subtext?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
  className?: string;
  onClick?: () => void;
}

const ICON_TONES: Record<NonNullable<StatCardProps['tone']>, string> = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  slate: 'bg-slate-100 text-slate-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  tone = 'blue',
  className,
  onClick,
}) => {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'p-4 flex items-start justify-between gap-3',
        onClick && 'cursor-pointer hover:border-blue-300 transition-colors duration-150',
        className
      )}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-medium text-slate-500 truncate" title={label}>
          {label}
        </p>
        <div className="text-lg font-bold text-slate-900 tabular-nums truncate">{value}</div>
        {subtext && <div className="text-xs text-slate-500 truncate">{subtext}</div>}
      </div>
      {icon && (
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
            ICON_TONES[tone]
          )}
        >
          {icon}
        </div>
      )}
    </Card>
  );
};
