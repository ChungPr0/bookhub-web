import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: 'sm' | 'md';
  onChange: (nextValue: number) => void;
  className?: string;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  min = 1,
  max = 99,
  disabled = false,
  size = 'md',
  onChange,
  className,
}) => {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;

  const isSmall = size === 'sm';

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden shrink-0',
        isSmall ? 'h-8' : 'h-10',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      <button
        type="button"
        disabled={!canDecrease}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Giảm số lượng"
        className={cn(
          'flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer',
          isSmall ? 'w-7 h-full' : 'w-9 h-full'
        )}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span
        className={cn(
          'text-center font-semibold text-slate-900 tabular-nums select-none border-x border-slate-200 flex items-center justify-center h-full',
          isSmall ? 'w-8 text-xs' : 'w-10 text-sm'
        )}
      >
        {value}
      </span>
      <button
        type="button"
        disabled={!canIncrease}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Tăng số lượng"
        className={cn(
          'flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer',
          isSmall ? 'w-7 h-full' : 'w-9 h-full'
        )}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
