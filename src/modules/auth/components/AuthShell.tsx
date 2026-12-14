import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface AuthShellProps {
  children: React.ReactNode;
  isModal?: boolean;
  onClose?: () => void;
  className?: string;
}

export const AuthShell: React.FC<AuthShellProps> = ({
  children,
  isModal = false,
  onClose,
  className = '',
}) => {
  return (
    <div
      className={cn(
        'w-full max-w-md rounded-xl border border-slate-200 bg-white relative max-h-[90vh] flex flex-col overflow-hidden',
        isModal && 'shadow-lg',
        className
      )}
      role="region"
      aria-label="Xác thực BookHub"
    >
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      <div className="w-full overflow-y-auto">{children}</div>
    </div>
  );
};
