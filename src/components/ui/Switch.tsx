import React from 'react';
import { cn } from '@/core/utils/cn';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  ariaLabel,
  className,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex items-center gap-2.5 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
    >
      <span
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150',
          checked ? 'bg-blue-600 border-blue-600' : 'bg-slate-200 border-slate-300'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150',
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          )}
        />
      </span>
      {label && <span className="text-xs font-medium text-slate-700 whitespace-nowrap">{label}</span>}
    </button>
  );
};
