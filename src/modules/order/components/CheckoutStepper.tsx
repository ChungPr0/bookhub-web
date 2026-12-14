import React from 'react';
import { Check, ShoppingBag, CreditCard, CheckCircle2 } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export interface CheckoutStepperProps {
  currentStep: 1 | 2 | 3;
  className?: string;
}

const STEPS = [
  { step: 1, label: 'Giỏ hàng', icon: ShoppingBag },
  { step: 2, label: 'Thanh toán', icon: CreditCard },
  { step: 3, label: 'Hoàn tất', icon: CheckCircle2 },
] as const;

export const CheckoutStepper: React.FC<CheckoutStepperProps> = ({ currentStep, className }) => {
  return (
    <nav aria-label="Tiến trình đặt hàng" className={cn('w-full', className)}>
      <ol className="flex items-center justify-between max-w-2xl mx-auto">
        {STEPS.map((item, idx) => {
          const isCompleted = currentStep > item.step;
          const isActive = currentStep === item.step;
          const Icon = item.icon;

          return (
            <React.Fragment key={item.step}>
              <li className="flex items-center gap-2.5 shrink-0">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-150',
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isActive
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-white border border-slate-200 text-slate-400'
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="hidden sm:block">
                  <span className="text-3xs font-semibold uppercase tracking-wider text-slate-400 block leading-none">
                    Bước {item.step}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-bold mt-0.5 block leading-tight',
                      isActive
                        ? 'text-blue-600'
                        : isCompleted
                          ? 'text-slate-800'
                          : 'text-slate-400'
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              </li>

              {idx < STEPS.length - 1 && (
                <div className="flex-1 mx-3 sm:mx-5 h-0.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={cn(
                      'h-full transition-colors duration-150',
                      currentStep > item.step ? 'w-full bg-emerald-600' : 'w-0 bg-blue-600'
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
