import React from 'react';
import { Star, BadgeCheck, ShieldCheck } from 'lucide-react';
import { BookReviewDto } from '../types/catalog.types';
import { formatVNDate } from '@/core/utils/dateTime';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/common/StatusBadge';

export interface ReviewItemProps {
  review: BookReviewDto;
}

export const ReviewItem: React.FC<ReviewItemProps> = ({ review }) => {
  const displayName = review.customer?.displayName || 'Độc giả BookHub';
  const avatarUrl = review.customer?.avatarUrl;

  return (
    <div className="py-4 border-b border-slate-100 last:border-0 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h5 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {displayName}
              </h5>
              {review.isVerifiedPurchase && (
                <Badge variant="success" size="sm">
                  <BadgeCheck className="w-3 h-3" /> Đã mua hàng
                </Badge>
              )}
              {review.customer?.tier && (
                <StatusBadge domain="tier" status={review.customer.tier} dot={false} />
              )}
            </div>
            <div className="flex items-center gap-0.5 text-amber-400 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= review.rating ? 'fill-current text-amber-400' : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <span className="text-2xs text-slate-400 tabular-nums shrink-0">
          {formatVNDate(review.createdAt)}
        </span>
      </div>

      {review.content && (
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line pl-0 sm:pl-13">
          {review.content}
        </p>
      )}

      {review.adminReply && (
        <div className="sm:ml-13 p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-2xs font-bold text-blue-700">
              <ShieldCheck className="w-3.5 h-3.5" /> Phản hồi từ BookHub
            </span>
            <span className="text-3xs text-slate-400 tabular-nums">
              {formatVNDate(review.adminReply.repliedAt)}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">{review.adminReply.content}</p>
        </div>
      )}
    </div>
  );
};
