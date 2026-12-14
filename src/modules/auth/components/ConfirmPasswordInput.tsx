import React from 'react';
import { Lock, Check, X } from 'lucide-react';
import { evaluatePasswordStrength } from '../schemas/authSchemas';
import { cn } from '@/core/utils/cn';

export interface ConfirmPasswordInputProps {
  id: string;
  label: string;
  value: string;
  targetPassword: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  capsLockOn?: boolean;
}

export const ConfirmPasswordInput: React.FC<ConfirmPasswordInputProps> = ({
  id,
  label,
  value,
  targetPassword,
  onChange,
  placeholder = 'Nhập lại mật khẩu',
  disabled = false,
  error,
  required = false,
  autoComplete = 'new-password',
  onKeyDown,
  capsLockOn = false,
}) => {
  const hasValue = value.length > 0;
  const isMatching = hasValue && value === targetPassword;
  const isTargetValid = evaluatePasswordStrength(targetPassword).isValidBR01;
  const isFullyMatched = isMatching && isTargetValid;
  const isMismatch = hasValue && !isMatching;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 truncate">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {capsLockOn && (
          <span className="text-3xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
            Caps Lock
          </span>
        )}
      </div>

      <div className="relative flex items-center">
        <div className="absolute left-3 text-slate-400 pointer-events-none">
          <Lock className="w-4 h-4" />
        </div>
        <input
          id={id}
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          maxLength={64}
          className={cn(
            'w-full h-10 pl-9 pr-3 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150',
            'focus:outline-hidden focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
            isMismatch || error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
              : isFullyMatched
                ? 'border-emerald-400 focus:border-emerald-600 focus:ring-emerald-600/15'
                : 'border-slate-200 hover:border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
          )}
        />
      </div>

      {isMismatch ? (
        <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
          <X className="w-3.5 h-3.5 shrink-0" />
          <span>Mật khẩu chưa khớp</span>
        </p>
      ) : isFullyMatched ? (
        <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Mật khẩu trùng khớp</span>
        </p>
      ) : error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : null}
    </div>
  );
};
