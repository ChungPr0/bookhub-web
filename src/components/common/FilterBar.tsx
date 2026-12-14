import React from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/core/utils/cn';

export interface FilterBarProps {
  children: React.ReactNode;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({ children, className }) => {
  return (
    <Card className={cn('p-3.5', className)}>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </Card>
  );
};
