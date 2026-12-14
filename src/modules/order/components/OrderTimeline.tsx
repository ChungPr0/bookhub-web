import React from 'react';
import { CheckCircle2, Circle, XCircle, RotateCcw, Clock } from 'lucide-react';
import { OrderStatus, OrderTimelineEventDto } from '../types/order.types';
import { Alert } from '@/components/ui/Alert';
import { formatVNDateTime } from '@/core/utils/dateTime';

export interface OrderTimelineProps {
  events: OrderTimelineEventDto[];
  currentStatus: OrderStatus;
}

const FLOW_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'PENDING', label: 'Đặt hàng' },
  { status: 'CONFIRMED', label: 'Đã xác nhận' },
  { status: 'SHIPPING', label: 'Đang giao' },
  { status: 'COMPLETED', label: 'Hoàn thành' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Chờ xử lý',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang vận chuyển',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  RETURNED: 'Đã trả hàng',
};

const ACTOR_LABELS: Record<string, string> = {
  CUSTOMER: 'Khách hàng',
  ADMIN: 'Quản trị viên',
  STAFF: 'Nhân viên',
  MANAGER: 'Quản lý',
  SYSTEM: 'Hệ thống',
};

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ events, currentStatus }) => {
  const isTerminalNegative = currentStatus === 'CANCELLED' || currentStatus === 'RETURNED';
  const currentStepIdx = FLOW_STEPS.findIndex((s) => s.status === currentStatus);

  const stepTimestamps = new Map<OrderStatus, string>();
  for (const ev of events) {
    if (!stepTimestamps.has(ev.toStatus)) {
      stepTimestamps.set(ev.toStatus, ev.timestamp);
    }
  }

  return (
    <div className="w-full space-y-5">
      {isTerminalNegative ? (
        <Alert
          variant={currentStatus === 'CANCELLED' ? 'error' : 'warning'}
          icon={
            currentStatus === 'CANCELLED' ? (
              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            )
          }
          title={`Đơn hàng ở trạng thái: ${STATUS_LABELS[currentStatus]}`}
        >
          {stepTimestamps.get(currentStatus) && (
            <p className="text-2xs opacity-80">
              Cập nhật lúc {formatVNDateTime(stepTimestamps.get(currentStatus)!)}
            </p>
          )}
        </Alert>
      ) : (
        <div className="py-2">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-200 z-0" />
            {FLOW_STEPS.map((step, idx) => {
              const isCompleted = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx && currentStatus !== 'COMPLETED';
              const ts = stepTimestamps.get(step.status);

              return (
                <div
                  key={step.status}
                  className="relative z-10 flex flex-col items-center text-center flex-1"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-150 ${
                      isCompleted && !isCurrent
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-300 text-slate-300'
                    }`}
                  >
                    {isCompleted && !isCurrent ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-3 h-3 fill-current" />
                    )}
                  </div>
                  <span
                    className={`text-2xs font-bold mt-2 whitespace-nowrap ${
                      isCompleted ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  {ts && (
                    <span className="text-3xs text-slate-400 whitespace-nowrap mt-0.5">
                      {formatVNDateTime(ts)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chronological History Log */}
      {events.length > 0 && (
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <p className="text-2xs font-bold uppercase tracking-wider text-slate-400">
            Lịch sử cập nhật
          </p>
          <ol className="space-y-2.5">
            {events.map((ev) => (
              <li key={ev.id} className="flex items-start gap-2.5 text-xs">
                <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-bold text-slate-800">
                      {STATUS_LABELS[ev.toStatus] || ev.toStatus}
                    </span>
                    <span className="text-2xs text-slate-400">
                      {formatVNDateTime(ev.timestamp)}
                    </span>
                    {ev.actorType && (
                      <span className="text-3xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-medium">
                        {ACTOR_LABELS[ev.actorType] || ev.actorType}
                      </span>
                    )}
                  </div>
                  {ev.note && <p className="text-2xs text-slate-500 mt-0.5">{ev.note}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
