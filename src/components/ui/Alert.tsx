import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  icon?: React.ReactNode;
}

const VARIANT_STYLES: Record<NonNullable<AlertProps['variant']>, string> = {
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  error: 'bg-rose-50 border-rose-200 text-rose-800',
};

const DEFAULT_ICONS: Record<NonNullable<AlertProps['variant']>, React.ReactNode> = {
  info: <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />,
  success: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />,
  warning: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />,
  error: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />,
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  icon,
  children,
  className,
  ...props
}) => {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg border px-3.5 py-2.5 text-xs flex items-start gap-2.5 leading-relaxed',
        VARIANT_STYLES[variant],
        className
      )}
      {...props}
    >
      {icon !== undefined ? icon : DEFAULT_ICONS[variant]}
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};
