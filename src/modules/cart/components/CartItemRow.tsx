import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, AlertTriangle } from 'lucide-react';
import { CartItemDto } from '../types/cart.types';
import { formatVND } from '@/core/utils/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { QuantityStepper } from '@/components/common/QuantityStepper';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100';

export interface CartItemRowProps {
  item: CartItemDto;
  onUpdateQuantity: (bookId: number, qty: number) => void;
  onRemove: (bookId: number) => void;
  onToggleSelect?: (bookId: number) => void;
  isUpdating?: boolean;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
  onToggleSelect,
  isUpdating,
}) => {
  const isAvailable = item.availability === 'AVAILABLE';
  const isDisabledQty =
    Boolean(isUpdating) ||
    item.availability === 'OUT_OF_STOCK' ||
    item.availability === 'UNAVAILABLE';
  const maxQty = Math.max(1, item.maxPurchasableQuantity || 1);

  return (
    <div
      className={`flex items-center gap-3 py-4 border-b border-slate-100 last:border-0 ${
        !isAvailable ? 'opacity-75' : ''
      }`}
    >
      {/* Checkbox */}
      {onToggleSelect && (
        <Checkbox
          checked={item.selected}
          disabled={!isAvailable || isUpdating}
          onChange={() => onToggleSelect(item.bookId)}
          aria-label={`Chọn sách ${item.title}`}
        />
      )}

      {/* Book Thumbnail */}
      <Link to={`/books/${item.slug}`} className="shrink-0">
        <img
          src={item.thumbnailUrl || FALLBACK_IMAGE}
          alt={item.title}
          className="w-14 h-20 object-cover rounded-lg border border-slate-200 bg-slate-50"
        />
      </Link>

      {/* Info & Quantity */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/books/${item.slug}`}
            className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1 hover:text-blue-600 transition-colors duration-150"
          >
            {item.title}
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onRemove(item.bookId)}
            disabled={isUpdating}
            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
            aria-label="Xóa sách khỏi giỏ"
            title="Xóa"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-2xs text-slate-500 truncate">{item.authorName}</p>

        {/* Availability status badge */}
        {item.availability === 'OUT_OF_STOCK' && (
          <Badge variant="destructive" size="sm">
            Tạm hết hàng
          </Badge>
        )}
        {item.availability === 'UNAVAILABLE' && (
          <Badge variant="destructive" size="sm">
            Ngừng kinh doanh
          </Badge>
        )}
        {item.availability === 'INSUFFICIENT_STOCK' && (
          <Badge variant="warning" size="sm" className="inline-flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Còn {item.maxPurchasableQuantity} cuốn
          </Badge>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-xs sm:text-sm font-bold text-blue-600">
              {formatVND(item.salePrice)}
            </span>
            {item.originalPrice > item.salePrice && (
              <span className="text-3xs text-slate-400 line-through">
                {formatVND(item.originalPrice)}
              </span>
            )}
          </div>

          <QuantityStepper
            size="sm"
            value={item.quantity}
            min={1}
            max={maxQty}
            disabled={isDisabledQty}
            onChange={(next) => onUpdateQuantity(item.bookId, next)}
          />
        </div>
      </div>
    </div>
  );
};
