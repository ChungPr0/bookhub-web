import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: ModalSize;
  size?: ModalSize;
  closeOnBackdrop?: boolean;
  className?: string;
}

const MAX_WIDTH_STYLES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth,
  size,
  closeOnBackdrop = true,
  className,
}) => {
  const pointerDownOnBackdrop = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedSize = size || maxWidth || 'md';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        pointerDownOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (closeOnBackdrop && pointerDownOnBackdrop.current && e.target === e.currentTarget) {
          onClose();
        }
        pointerDownOnBackdrop.current = false;
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40"
    >
      <div
        className={cn(
          'w-full rounded-xl bg-white p-5 shadow-lg border border-slate-200 max-h-[90vh] flex flex-col',
          MAX_WIDTH_STYLES[resolvedSize],
          className
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-200 mb-4 shrink-0">
            <div className="min-w-0">
              {title && (
                <h3 className="text-base font-bold text-slate-900 leading-snug truncate">
                  {title}
                </h3>
              )}
              {description && (
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer shrink-0"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="overflow-y-auto flex-1 min-h-0">{children}</div>

        {footer && (
          <div className="pt-4 mt-4 border-t border-slate-200 shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
};
