import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { BookCardDto } from '../types/catalog.types';
import {
  useWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} from '@/modules/cart/hooks/useCartQueries';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import { formatVND } from '@/core/utils/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/core/utils/cn';

const FALLBACK_BOOK_COVER = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400';

export interface BookCardProps {
  book: BookCardDto;
  onAddToCart?: (book: BookCardDto) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onAddToCart }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const openLoginModal = useAuthModalStore((state) => state.openLoginModal);
  const { data: wishlistData } = useWishlistQuery();
  const addWishlistMutation = useAddToWishlistMutation();
  const removeWishlistMutation = useRemoveFromWishlistMutation();

  const isInWishlist = Boolean(wishlistData?.items?.some((item) => item.id === book.id));
  const isWishlistPending = addWishlistMutation.isPending || removeWishlistMutation.isPending;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      openLoginModal({
        mode: 'login',
        title: 'Đăng nhập để lưu sách yêu thích',
        subtitle: 'Lưu các tựa sách bạn quan tâm vào danh sách yêu thích cá nhân',
      });
      return;
    }
    if (user && user.role !== 'CUSTOMER') return;
    if (isInWishlist) {
      removeWishlistMutation.mutate(book.id);
    } else {
      addWishlistMutation.mutate(book.id);
    }
  };

  const isOutOfStock = book.stockStatus === 'OUT_OF_STOCK';
  const isLowStock = book.stockStatus === 'LOW_STOCK';
  const authorNames =
    book.authors && book.authors.length > 0
      ? book.authors.map((a) => a.name).join(', ')
      : 'Đang cập nhật';
  const avgRating = typeof book.avgRating === 'number' ? book.avgRating : 0;

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-400 transition-colors duration-150">
      <div>
        {/* Book Cover 3:4 */}
        <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg bg-slate-100 border border-slate-100 mb-3">
          <Link to={`/books/${book.slug}`} className="block h-full w-full">
            <img
              src={book.thumbnailUrl || FALLBACK_BOOK_COVER}
              alt={book.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </Link>

          {/* Top Left Badges */}
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1 pointer-events-none">
            {book.discountPercent > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-3xs font-bold tabular-nums">
                -{book.discountPercent}%
              </span>
            )}
            {book.isBestSeller && (
              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-3xs font-bold">
                Bán chạy
              </span>
            )}
          </div>

          {/* Wishlist Heart */}
          {(!user || user.role === 'CUSTOMER') && (
            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={isWishlistPending}
              className={cn(
                'absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center border transition-colors duration-150 cursor-pointer',
                isInWishlist
                  ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                  : 'bg-white text-slate-500 border-slate-200 hover:text-rose-600 hover:border-rose-200'
              )}
              aria-label={isInWishlist ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
              title={isInWishlist ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
            >
              <Heart className={cn('w-3.5 h-3.5', isInWishlist && 'fill-current')} />
            </button>
          )}

          {/* Low Stock Pill */}
          {isLowStock && (
            <div className="absolute bottom-2 left-2 pointer-events-none">
              <Badge variant="warning" size="sm">
                Sắp hết
              </Badge>
            </div>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
              <Badge variant="default" size="md">
                Tạm hết hàng
              </Badge>
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="space-y-1.5 px-0.5">
          <p className="text-2xs font-medium text-slate-500 truncate" title={authorNames}>
            {authorNames}
          </p>
          <Link to={`/books/${book.slug}`} className="block">
            <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.35rem] group-hover:text-blue-600 transition-colors duration-150">
              {book.title}
            </h4>
          </Link>

          {/* Rating & Sold */}
          <div className="flex items-center justify-between gap-1 pt-0.5">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="text-2xs font-bold text-slate-700 tabular-nums">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-3xs text-slate-400 tabular-nums">
                ({book.reviewCount ?? 0})
              </span>
            </div>
            {book.soldCount > 0 && (
              <span className="text-3xs text-slate-400 tabular-nums">
                Đã bán {book.soldCount.toLocaleString('vi-VN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Price + Add to Cart */}
      <div className="mt-3 pt-2.5 px-0.5 border-t border-slate-100 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm sm:text-[15px] font-bold text-blue-600 tabular-nums leading-tight">
            {formatVND(book.salePrice)}
          </div>
          {book.originalPrice > book.salePrice ? (
            <div className="text-2xs text-slate-400 line-through tabular-nums mt-0.5">
              {formatVND(book.originalPrice)}
            </div>
          ) : (
            <div className="h-4" />
          )}
        </div>

        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          disabled={isOutOfStock}
          onClick={() => onAddToCart && onAddToCart(book)}
          aria-label={`Thêm ${book.title} vào giỏ hàng`}
          title={isOutOfStock ? 'Tạm hết hàng' : 'Thêm vào giỏ'}
          className="shrink-0"
        >
          <ShoppingCart className="w-4 h-4" />
        </Button>
      </div>
    </article>
  );
};
