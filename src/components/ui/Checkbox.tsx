import React from 'react';
import { cn } from '@/core/utils/cn';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, disabled, ...props }, ref) => {
    const generatedId = React.useId();
    const checkboxId = id || generatedId;

    return (
      <label
        htmlFor={checkboxId}
        className={cn(
          'inline-flex items-center gap-2 select-none',
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          className
        )}
      >
        <input
          id={checkboxId}
          ref={ref}
          type="checkbox"
          disabled={disabled}
          className="w-4 h-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-2 focus:ring-blue-600/20 cursor-pointer shrink-0 disabled:cursor-not-allowed"
          {...props}
        />
        {(label || description) && (
          <span className="min-w-0">
            {label && <span className="text-xs sm:text-sm font-medium text-slate-700 block">{label}</span>}
            {description && <span className="text-xs text-slate-500 block">{description}</span>}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
