import React from 'react';
import { cn } from '@/core/utils/cn';

export interface TabOption<T extends string = string> {
  key: T;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface TabsProps<T extends string = string> {
  tabs: TabOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  variant?: 'pills' | 'underline';
  fullWidth?: boolean;
  className?: string;
}

export function Tabs<T extends string = string>({
  tabs,
  activeKey,
  onChange,
  variant = 'pills',
  fullWidth = false,
  className,
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={cn(
          'flex items-center gap-1 overflow-x-auto border-b border-slate-200',
          className
        )}
      >
        {tabs.map((tab) => {
          const isActive = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.key)}
              className={cn(
                'relative h-10 px-3.5 text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer border-b-2 -mb-px',
                fullWidth && 'flex-1',
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-md text-2xs font-semibold tabular-nums',
                    isActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200 overflow-x-auto max-w-full',
        fullWidth && 'flex w-full',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={cn(
              'h-8 px-3 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer',
              fullWidth && 'flex-1',
              isActive
                ? 'bg-white text-blue-600 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-md text-2xs font-semibold tabular-nums',
                  isActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-200/80 text-slate-600'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
