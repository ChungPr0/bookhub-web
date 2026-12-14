import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  homeTo?: string;
  homeLabel?: string;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  showHome = true,
  homeTo = '/',
  homeLabel = 'Trang chủ',
  className,
}) => {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-xs text-slate-500', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {showHome && (
          <li className="inline-flex items-center gap-1.5">
            <Link
              to={homeTo}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-blue-600 transition-colors duration-150"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{homeLabel}</span>
            </Link>
            {items.length > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-300" />}
          </li>
        )}

        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="hover:text-blue-600 transition-colors duration-150 truncate max-w-[180px]"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="font-semibold text-slate-800 truncate max-w-[240px]">
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
