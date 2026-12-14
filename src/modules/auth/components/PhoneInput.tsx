import React from 'react';
import { cn } from '@/core/utils/cn';

export interface PhoneInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      id = 'auth-phone-input',
      value,
      onChange,
      disabled = false,
      error,
      placeholder = 'Nhập số điện thoại',
      autoFocus = false,
      className = '',
    },
    ref
  ) => {
    return (
      <div className="w-full">
        <div
          className={cn(
            'relative flex items-center h-10 rounded-lg border bg-white transition-colors duration-150 focus-within:ring-2',
            error
              ? 'border-rose-300 focus-within:border-rose-500 focus-within:ring-rose-500/15'
              : 'border-slate-200 hover:border-slate-300 focus-within:border-blue-600 focus-within:ring-blue-600/15',
            disabled && 'bg-slate-50 text-slate-400 pointer-events-none',
            className
          )}
        >
          <div className="flex items-center px-3 h-full border-r border-slate-200 select-none shrink-0 bg-slate-50 rounded-l-lg">
            <span className="text-sm font-medium text-slate-700">+84</span>
          </div>

          <input
            ref={ref}
            id={id}
            type="tel"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            disabled={disabled}
            className="w-full h-full px-3 text-sm rounded-r-lg bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          />
        </div>
        {error && <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>}
      </div>
    );
  }
);

PhoneInput.displayName = 'PhoneInput';
