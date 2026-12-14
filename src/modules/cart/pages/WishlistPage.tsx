import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { useWishlistQuery, useAddToCartMutation } from '../hooks/useCartQueries';
import { WishlistItemDto } from '../types/cart.types';
import { BookCardDto } from '@/modules/catalog/types/catalog.types';
import { BookCard } from '@/modules/catalog/components/BookCard';
import { BookCardSkeleton } from '@/modules/catalog/components/BookCardSkeleton';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';

function toBookCardDto(item: WishlistItemDto): BookCardDto {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    thumbnailUrl: item.thumbnailUrl,
    authors: item.authors.map((a) => ({ id: a.id, name: a.name, slug: '' })),
    originalPrice: item.originalPrice,
    salePrice: item.salePrice,
    discountPercent: item.discountPercent,
    avgRating: item.avgRating,
    reviewCount: item.reviewCount,
    soldCount: 0,
    stockStatus: item.stockStatus,
    isBestSeller: item.isBestSeller,
  };
}

export const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const openLoginModal = useAuthModalStore((state) => state.openLoginModal);

  const [keyword, setKeyword] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(0);

  const { data, isLoading } = useWishlistQuery({
    keyword: keyword.trim() || undefined,
    inStockOnly: inStockOnly || undefined,
    page,
    size: 20,
  });
  const addToCartMutation = useAddToCartMutation();

  const handleAddToCart = (book: BookCardDto) => {
    addToCartMutation.mutate({
      bookId: book.id,
      slug: book.slug,
      quantity: 1,
      title: book.title,
      authorName: book.authors?.map((a) => a.name).join(', ') || '',
      salePrice: book.salePrice,
      listPrice: book.originalPrice,
      primaryImageUrl: book.thumbnailUrl || '',
      inStock: book.stockStatus !== 'OUT_OF_STOCK',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title="Đăng nhập để xem sách yêu thích"
          description="Lưu lại những cuốn sách yêu thích để theo dõi giá bán và mua sắm nhanh chóng."
          actionLabel="Đăng nhập"
          onAction={() => openLoginModal({ mode: 'login', redirectUrl: '/wishlist' })}
        />
      </div>
    );
  }

  if (user && user.role !== 'CUSTOMER') {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title="Tính năng dành cho khách hàng"
          description="Tài khoản quản trị không sử dụng danh sách yêu thích."
          actionLabel="Về trang quản trị"
          onAction={() => navigate('/admin/dashboard')}
        />
      </div>
    );
  }

  const items = data?.items || [];
  const pageMeta = data?.page;
  const totalCount = pageMeta?.totalElements ?? items.length;

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Sách yêu thích"
        description={`${totalCount.toLocaleString('vi-VN')} tác phẩm đã lưu`}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-56">
              <Input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(0);
                }}
                placeholder="Tìm trong yêu thích..."
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <Checkbox
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setPage(0);
              }}
              label="Chỉ sách còn hàng"
            />
          </div>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <BookCardSkeleton key={idx} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title={
            keyword || inStockOnly
              ? 'Không tìm thấy sách yêu thích phù hợp'
              : 'Danh sách yêu thích đang trống'
          }
          description={
            keyword || inStockOnly
              ? 'Thử xóa từ khóa hoặc bỏ lọc còn hàng để xem toàn bộ danh sách.'
              : 'Nhấn biểu tượng trái tim ở từng cuốn sách để lưu lại tại đây.'
          }
          actionLabel={keyword || inStockOnly ? 'Xóa bộ lọc' : 'Xem kho sách'}
          onAction={() => {
            if (keyword || inStockOnly) {
              setKeyword('');
              setInStockOnly(false);
              setPage(0);
            } else {
              navigate('/books');
            }
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <BookCard
                key={item.id}
                book={toBookCardDto(item)}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>

          {pageMeta && pageMeta.totalPages > 1 && (
            <Pagination page={pageMeta} onPageChange={(p) => setPage(p)} />
          )}
        </>
      )}
    </div>
  );
};
