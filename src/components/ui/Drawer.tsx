import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  side?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'max-w-xs',
  md: 'max-w-md',
  lg: 'max-w-xl',
};

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  description,
  side = 'right',
  size = 'md',
  children,
  footer,
  className,
}) => {
  const pointerDownOnBackdrop = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        pointerDownOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pointerDownOnBackdrop.current && e.target === e.currentTarget) {
          onClose();
        }
        pointerDownOnBackdrop.current = false;
      }}
      className={cn(
        'fixed inset-0 z-50 flex bg-slate-900/40',
        side === 'right' ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'w-full h-full bg-white shadow-lg flex flex-col border-slate-200',
          side === 'right' ? 'border-l' : 'border-r',
          SIZE_CLASSES[size],
          className
        )}
      >
        {(title || description) && (
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              {title && <div className="text-base font-bold text-slate-900 truncate">{title}</div>}
              {description && (
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{description}</p>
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

        <div className="flex-1 overflow-y-auto min-h-0 p-5">{children}</div>

        {footer && (
          <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
};
