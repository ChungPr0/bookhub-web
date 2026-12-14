import React from 'react';
import { cn } from '@/core/utils/cn';
import { TableSkeleton } from './Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { PageMetadata } from '@/core/types/api.types';

export const Table = React.forwardRef<HTMLTableElement, React.TableHTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-x-auto">
      <table ref={ref} className={cn('w-full text-left border-collapse text-sm', className)} {...props} />
    </div>
  )
);
Table.displayName = 'Table';

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600', className)}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn('divide-y divide-slate-100', className)} {...props} />
));
TableBody.displayName = 'TableBody';

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn('hover:bg-blue-50/30 transition-colors duration-150', className)}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn('px-4 py-3 font-semibold whitespace-nowrap text-slate-600', className)}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td ref={ref} className={cn('px-4 py-3 text-slate-700 align-middle', className)} {...props} />
));
TableCell.displayName = 'TableCell';

export interface DataTableContainerProps {
  isLoading?: boolean;
  isEmpty?: boolean;
  skeletonColumns?: number;
  skeletonRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  page?: PageMetadata;
  onPageChange?: (newPage: number) => void;
  children: React.ReactNode;
  className?: string;
}

export const DataTableContainer: React.FC<DataTableContainerProps> = ({
  isLoading = false,
  isEmpty = false,
  skeletonColumns = 5,
  skeletonRows = 6,
  emptyTitle = 'Chưa có dữ liệu',
  emptyDescription,
  emptyIcon,
  emptyActionLabel,
  onEmptyAction,
  page,
  onPageChange,
  children,
  className,
}) => {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white overflow-hidden', className)}>
      {isLoading ? (
        <TableSkeleton columns={skeletonColumns} rows={skeletonRows} />
      ) : isEmpty ? (
        <div className="p-6">
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
            className="border-0 bg-transparent py-8"
          />
        </div>
      ) : (
        <>
          {children}
          {page && onPageChange && page.totalPages > 1 && (
            <div className="px-4 py-2 border-t border-slate-200 bg-slate-50/50">
              <Pagination page={page} onPageChange={onPageChange} className="py-1" />
            </div>
          )}
        </>
      )}
    </div>
  );
};
