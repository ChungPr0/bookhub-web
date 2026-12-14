import React from 'react';
import { Lock, Check, Circle } from 'lucide-react';
import { evaluatePasswordStrength, PasswordStrengthResult } from '../schemas/authSchemas';
import { cn } from '@/core/utils/cn';

export interface PasswordInputWithStrengthProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  capsLockOn?: boolean;
}

export const PasswordInputWithStrength: React.FC<PasswordInputWithStrengthProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'Nhập mật khẩu',
  disabled = false,
  error,
  required = false,
  autoComplete = 'new-password',
  onKeyDown,
  capsLockOn = false,
}) => {
  const strength: PasswordStrengthResult = evaluatePasswordStrength(value);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
    }
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  const showMeter = value.length > 0 && !disabled;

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
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          maxLength={64}
          className={cn(
            'w-full h-10 pl-9 pr-3 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150',
            'focus:outline-hidden focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
            error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-slate-200 hover:border-slate-300 focus:border-blue-600 focus:ring-blue-600/15'
          )}
        />
      </div>

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

      {showMeter && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-2xs">
            <span className="text-slate-500">Độ mạnh:</span>
            {strength.label && (
              <span
                className={cn(
                  'font-semibold',
                  strength.score === 1 && 'text-rose-600',
                  strength.score === 2 && 'text-amber-600',
                  strength.score >= 3 && 'text-emerald-600'
                )}
              >
                {strength.label}
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1 h-1 rounded-full overflow-hidden">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className={cn(
                  'h-full rounded-full',
                  strength.score < bar
                    ? 'bg-slate-200'
                    : strength.score === 1
                      ? 'bg-rose-500'
                      : strength.score === 2
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                )}
              />
            ))}
          </div>

          {!strength.isValidBR01 && (
            <div className="grid grid-cols-2 gap-1 text-2xs text-slate-500 pt-0.5">
              <span className="inline-flex items-center gap-1">
                {strength.length ? (
                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 text-slate-300 shrink-0" />
                )}
                8–64 ký tự
              </span>
              <span className="inline-flex items-center gap-1">
                {strength.hasUpper && strength.hasLower ? (
                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 text-slate-300 shrink-0" />
                )}
                Chữ HOA &amp; thường
              </span>
              <span className="inline-flex items-center gap-1">
                {strength.hasNumber ? (
                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 text-slate-300 shrink-0" />
                )}
                Có chữ số
              </span>
              <span className="inline-flex items-center gap-1">
                {!strength.hasSpace ? (
                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-3 h-3 text-rose-400 shrink-0" />
                )}
                Không dấu cách
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
