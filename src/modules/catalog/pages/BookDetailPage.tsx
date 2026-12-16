import React, { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Zap,
  CheckCircle,
  Truck,
  RotateCcw,
  BookOpen,
  MessageSquarePlus,
  Heart,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  useBookDetailQuery,
  useBookReviewsQuery,
  useRelatedBooksQuery,
} from '../hooks/useCatalogQueries';
import {
  useAddToCartMutation,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} from '@/modules/cart/hooks/useCartQueries';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useAuthModalStore } from '@/modules/auth/store/useAuthModalStore';
import { BookCard } from '../components/BookCard';
import { ReviewItem } from '../components/ReviewItem';
import { WriteReviewModal } from '../components/WriteReviewModal';
import { Pagination } from '@/components/common/Pagination';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { StatusBadge } from '@/components/common/StatusBadge';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { EmptyState } from '@/components/common/EmptyState';
import { formatVND } from '@/core/utils/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabOption } from '@/components/ui/Tabs';
import { BookCardDto } from '../types/catalog.types';
import { cn } from '@/core/utils/cn';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600';

const LANGUAGE_LABELS: Record<string, string> = {
  VI: 'Tiếng Việt',
  EN: 'Tiếng Anh',
  JA: 'Tiếng Nhật',
  JP: 'Tiếng Nhật',
  CN: 'Tiếng Trung',
  ZH: 'Tiếng Trung',
  KR: 'Tiếng Hàn',
  FR: 'Tiếng Pháp',
  DE: 'Tiếng Đức',
  'VI-EN': 'Song ngữ Anh-Việt',
};

type ReviewRatingTabKey = 'all' | '5' | '4' | '3' | '2' | '1';

export const BookDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRatingFilter, setReviewRatingFilter] = useState<number | undefined>(undefined);
  const [reviewHasContent, setReviewHasContent] = useState<boolean | undefined>(undefined);
  const [reviewPage, setReviewPage] = useState(0);

  const { data: book, isLoading, isError } = useBookDetailQuery(slug);
  const { data: relatedBooks = [] } = useRelatedBooksQuery(slug, 8);
  const { data: reviewData } = useBookReviewsQuery(slug, {
    rating: reviewRatingFilter,
    hasContent: reviewHasContent,
    page: reviewPage,
    size: 10,
  });

  const addToCartMutation = useAddToCartMutation();
  const addToWishlistMutation = useAddToWishlistMutation();
  const removeFromWishlistMutation = useRemoveFromWishlistMutation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const openLoginModal = useAuthModalStore((state) => state.openLoginModal);

  const bookImages = book?.images;
  const sortedImages = useMemo(() => {
    if (!bookImages || bookImages.length === 0) return [FALLBACK_IMAGE];
    return [...bookImages].sort((a, b) => a.sortOrder - b.sortOrder).map((img) => img.url);
  }, [bookImages]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <Skeleton className="h-4 w-72" />
        <Card className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <Skeleton className="md:col-span-5 aspect-3/4 w-full rounded-xl" />
          <div className="md:col-span-7 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </Card>
      </div>
    );
  }

  if (isError || !book) {
    return (
      <EmptyState
        title="Không tìm thấy cuốn sách này"
        description="Sách có thể đã ngừng kinh doanh hoặc đường dẫn không chính xác."
        actionLabel="Quay lại kho sách"
        onAction={() => navigate('/books')}
      />
    );
  }

  const currentImage =
    selectedImage && sortedImages.includes(selectedImage) ? selectedImage : sortedImages[0];
  const isOutOfStock = book.stockStatus === 'OUT_OF_STOCK';
  const maxQty = Math.max(1, book.maxPurchasableQuantity || 1);
  const avgRating = book.ratingSummary?.avgRating ?? 0;
  const totalReviewCount = book.ratingSummary?.reviewCount ?? 0;
  const distribution = book.ratingSummary?.distribution || {};
  const authorNames =
    book.authors && book.authors.length > 0
      ? book.authors.map((a) => a.name).join(', ')
      : 'Đang cập nhật';

  const handleAddToCart = () => {
    addToCartMutation.mutate({
      bookId: book.id,
      slug: book.slug,
      quantity,
      title: book.title,
      authorName: authorNames,
      salePrice: book.salePrice,
      listPrice: book.originalPrice,
      primaryImageUrl: sortedImages[0],
      stockQuantity: maxQty,
      inStock: !isOutOfStock,
    });
  };

  const handleToggleWishlist = () => {
    if (!isAuthenticated) {
      openLoginModal({
        mode: 'login',
        title: 'Đăng nhập để lưu sách yêu thích',
        subtitle: 'Lưu cuốn sách này vào danh sách yêu thích của bạn',
      });
      return;
    }
    if (user && user.role !== 'CUSTOMER') return;
    if (book.isInWishlist) {
      removeFromWishlistMutation.mutate(book.id);
    } else {
      addToWishlistMutation.mutate(book.id);
    }
  };

  const handleRelatedAddToCart = (item: BookCardDto) => {
    addToCartMutation.mutate({
      bookId: item.id,
      slug: item.slug,
      quantity: 1,
      title: item.title,
      authorName: item.authors?.map((a) => a.name).join(', ') || '',
      salePrice: item.salePrice,
      listPrice: item.originalPrice,
      primaryImageUrl: item.thumbnailUrl || '',
      stockQuantity: 99,
      inStock: item.stockStatus !== 'OUT_OF_STOCK',
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    if (!isAuthenticated) {
      openLoginModal({
        redirectUrl: '/checkout',
        title: 'Đăng nhập để thanh toán',
        subtitle: 'Vui lòng đăng nhập để hoàn tất đơn mua sách của bạn',
        onSuccess: () => navigate('/checkout'),
      });
      return;
    }
    navigate('/checkout');
  };

  const reviews = reviewData?.items || [];
  const reviewPageMeta = reviewData?.page;

  const reviewTabs: TabOption<ReviewRatingTabKey>[] = [
    { key: 'all', label: 'Tất cả', count: totalReviewCount },
    { key: '5', label: '5 sao', count: distribution['5'] || 0 },
    { key: '4', label: '4 sao', count: distribution['4'] || 0 },
    { key: '3', label: '3 sao', count: distribution['3'] || 0 },
    { key: '2', label: '2 sao', count: distribution['2'] || 0 },
    { key: '1', label: '1 sao', count: distribution['1'] || 0 },
  ];

  const activeReviewTab: ReviewRatingTabKey = reviewRatingFilter
    ? (String(reviewRatingFilter) as ReviewRatingTabKey)
    : 'all';

  const breadcrumbItems = [
    { label: 'Kho sách', to: '/books' },
    ...(book.breadcrumb && book.breadcrumb.length > 0
      ? book.breadcrumb.map((bc) => ({
          label: bc.name,
          to: `/books?categorySlug=${encodeURIComponent(bc.slug)}`,
        }))
      : book.category
        ? [
            {
              label: book.category.name,
              to: `/books?categorySlug=${encodeURIComponent(book.category.slug)}`,
            },
          ]
        : []),
    { label: book.title },
  ];

  const specs = [
    book.isbn ? { label: 'Mã ISBN', value: <span className="font-mono">{book.isbn}</span> } : null,
    book.publisher
      ? {
          label: 'Nhà xuất bản',
          value: (
            <Link
              to={`/publishers/${encodeURIComponent(book.publisher.slug)}`}
              className="text-blue-600 hover:underline"
            >
              {book.publisher.name}
            </Link>
          ),
        }
      : null,
    book.translator ? { label: 'Dịch giả', value: book.translator } : null,
    book.publicationYear ? { label: 'Năm xuất bản', value: String(book.publicationYear) } : null,
    book.language
      ? { label: 'Ngôn ngữ', value: LANGUAGE_LABELS[book.language] || book.language }
      : null,
    book.pageCount ? { label: 'Số trang', value: `${book.pageCount} trang` } : null,
    book.coverType
      ? {
          label: 'Hình thức bìa',
          value: book.coverType === 'HARDCOVER' ? 'Bìa cứng' : 'Bìa mềm',
        }
      : null,
    book.dimensions ? { label: 'Kích thước', value: book.dimensions } : null,
    book.weightGram ? { label: 'Trọng lượng', value: `${book.weightGram} gram` } : null,
  ].filter(Boolean) as Array<{ label: string; value: React.ReactNode }>;

  const hasLongDescription = Boolean(book.description && book.description.length > 420);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-28 md:pb-16">
      <Breadcrumb items={breadcrumbItems} />

      {/* Product Showcase Card */}
      <Card className="p-5 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Image Gallery */}
          <div className="md:col-span-5 space-y-3 md:sticky md:top-22">
            <div className="aspect-3/4 w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
              <img
                src={currentImage}
                alt={book.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {book.discountPercent > 0 && (
                  <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-2xs font-bold tabular-nums">
                    -{book.discountPercent}%
                  </span>
                )}
                {book.isBestSeller && (
                  <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white text-2xs font-bold">
                    Bán chạy
                  </span>
                )}
              </div>
            </div>

            {sortedImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {sortedImages.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={cn(
                      'w-16 h-21 rounded-lg overflow-hidden border-2 transition-colors duration-150 shrink-0 cursor-pointer',
                      currentImage === img
                        ? 'border-blue-600'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    )}
                  >
                    <img src={img} alt={`Ảnh ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Info & Buy Controls */}
          <div className="md:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center flex-wrap gap-2">
                {book.category && (
                  <Link to={`/books?categorySlug=${encodeURIComponent(book.category.slug)}`}>
                    <Badge variant="info" size="md">
                      {book.category.name}
                    </Badge>
                  </Link>
                )}
                <StatusBadge domain="stock" status={book.stockStatus} size="md" />
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 leading-tight tracking-tight">
                {book.title}
              </h1>

              <div className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Tác giả:{' '}
                  {book.authors && book.authors.length > 0 ? (
                    book.authors.map((author, idx) => (
                      <React.Fragment key={author.id}>
                        <Link
                          to={`/authors/${encodeURIComponent(author.slug)}`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          {author.name}
                        </Link>
                        {idx < book.authors.length - 1 && ', '}
                      </React.Fragment>
                    ))
                  ) : (
                    <span className="font-semibold text-slate-800">Đang cập nhật</span>
                  )}
                </span>
                {book.publisher && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>
                      NXB:{' '}
                      <Link
                        to={`/publishers/${encodeURIComponent(book.publisher.slug)}`}
                        className="text-slate-800 font-semibold hover:text-blue-600 hover:underline"
                      >
                        {book.publisher.name}
                      </Link>
                    </span>
                  </>
                )}
              </div>

              {/* Ratings & Sold Summary */}
              <div className="flex items-center flex-wrap gap-3 pt-1">
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        'w-4 h-4',
                        s <= Math.round(avgRating) ? 'fill-current' : 'text-slate-200'
                      )}
                    />
                  ))}
                  <span className="text-sm font-bold text-slate-900 ml-1 tabular-nums">
                    {avgRating.toFixed(1)}
                  </span>
                </div>
                <span className="text-slate-200">|</span>
                <a
                  href="#reviews-section"
                  className="text-xs text-slate-500 hover:text-blue-600 font-medium tabular-nums"
                >
                  {totalReviewCount.toLocaleString('vi-VN')} đánh giá
                </a>
                <span className="text-slate-200">|</span>
                <span className="text-xs text-slate-500 font-medium tabular-nums">
                  Đã bán {book.soldCount.toLocaleString('vi-VN')}
                </span>
              </div>
            </div>

            {/* Pricing Box */}
            <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-baseline flex-wrap gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-blue-600 tabular-nums tracking-tight">
                {formatVND(book.salePrice)}
              </span>
              {book.originalPrice > book.salePrice && (
                <>
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    {formatVND(book.originalPrice)}
                  </span>
                  <Badge variant="success" size="md">
                    Tiết kiệm {formatVND(book.originalPrice - book.salePrice)}
                  </Badge>
                </>
              )}
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="space-y-4">
              <div className="flex items-center flex-wrap gap-3">
                <span className="text-xs font-semibold text-slate-700">Số lượng:</span>
                <QuantityStepper
                  value={quantity}
                  min={1}
                  max={maxQty}
                  disabled={isOutOfStock}
                  onChange={setQuantity}
                />
                {!isOutOfStock && (
                  <span className="text-2xs text-slate-500 tabular-nums">
                    Còn {maxQty} cuốn
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <Button
                  variant="secondary"
                  className="flex-1"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  leftIcon={<ShoppingCart className="w-4 h-4" />}
                >
                  Thêm vào giỏ
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  leftIcon={<Zap className="w-4 h-4" />}
                >
                  Mua ngay
                </Button>
                {(!user || user.role === 'CUSTOMER') && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleToggleWishlist}
                    disabled={
                      addToWishlistMutation.isPending || removeFromWishlistMutation.isPending
                    }
                    className={cn(
                      book.isInWishlist
                        ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                        : 'text-slate-500 hover:border-rose-200 hover:text-rose-600'
                    )}
                    aria-label={book.isInWishlist ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                    title={book.isInWishlist ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
                  >
                    <Heart className={cn('w-4 h-4', book.isInWishlist && 'fill-current')} />
                  </Button>
                )}
              </div>
            </div>

            {/* Assurance Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Sách bản quyền chính hãng 100%</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Miễn phí vận chuyển đơn từ 300.000 ₫</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Đổi trả miễn phí 7 ngày nếu lỗi in</span>
              </div>
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Đóng gói chống sốc, đồng kiểm khi nhận</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Specifications & Description */}
      <Card className="p-5 sm:p-8 space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
            Thông tin xuất bản
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 rounded-xl border border-slate-200 overflow-hidden text-xs">
            {specs.map((row, idx) => (
              <div
                key={row.label}
                className={cn(
                  'flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-100',
                  idx % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'
                )}
              >
                <span className="text-slate-500">{row.label}</span>
                <span className="font-semibold text-slate-900 text-right">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {book.description && (
          <div className="pt-2 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Giới thiệu tác phẩm</h3>
            <p
              className={cn(
                'text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line',
                hasLongDescription && !isDescExpanded && 'line-clamp-6'
              )}
            >
              {book.description}
            </p>
            {hasLongDescription && (
              <button
                type="button"
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer transition-colors duration-150"
              >
                {isDescExpanded ? (
                  <>
                    Thu gọn <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Xem thêm <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Reader Reviews Section */}
      <Card id="reviews-section" className="p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Đánh giá sách</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {totalReviewCount.toLocaleString('vi-VN')} nhận xét từ khách hàng đã mua
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setIsReviewModalOpen(true)}
            leftIcon={<MessageSquarePlus className="w-4 h-4" />}
          >
            Đánh giá sách
          </Button>
        </div>

        {/* Rating Breakdown & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-blue-50/70 rounded-xl p-5 border border-blue-100">
          <div className="md:col-span-4 text-center md:border-r md:border-blue-100 md:pr-6">
            <div className="text-4xl font-bold text-slate-900 tabular-nums">
              {avgRating.toFixed(1)}
              <span className="text-base font-semibold text-slate-400">/5</span>
            </div>
            <div className="flex justify-center items-center gap-1 text-amber-400 my-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={cn(
                    'w-4 h-4',
                    s <= Math.round(avgRating) ? 'fill-current' : 'text-slate-200'
                  )}
                />
              ))}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {totalReviewCount.toLocaleString('vi-VN')} lượt đánh giá
            </p>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = distribution[String(star)] || 0;
                const percent =
                  totalReviewCount > 0 ? Math.round((count * 100) / totalReviewCount) : 0;
                return (
                  <div key={star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-10 font-semibold text-slate-600 shrink-0">{star} sao</span>
                    <div className="flex-1 h-2 bg-white rounded-full overflow-hidden border border-slate-200/70">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-slate-500 font-mono text-2xs tabular-nums">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Tabs
                tabs={reviewTabs}
                activeKey={activeReviewTab}
                onChange={(key) => {
                  setReviewRatingFilter(key === 'all' ? undefined : Number(key));
                  setReviewPage(0);
                }}
              />
              <Checkbox
                checked={Boolean(reviewHasContent)}
                onChange={(e) => {
                  setReviewHasContent(e.target.checked ? true : undefined);
                  setReviewPage(0);
                }}
                label="Có nhận xét"
              />
            </div>
          </div>
        </div>

        {reviews.length === 0 ? (
          <EmptyState
            title="Chưa có đánh giá nào"
            description="Hãy là người đầu tiên chia sẻ cảm nhận về cuốn sách này sau khi mua hàng."
            actionLabel="Đánh giá sách"
            onAction={() => setIsReviewModalOpen(true)}
          />
        ) : (
          <>
            <div>
              {reviews.map((rev) => (
                <ReviewItem key={rev.id} review={rev} />
              ))}
            </div>
            {reviewPageMeta && reviewPageMeta.totalPages > 1 && (
              <Pagination page={reviewPageMeta} onPageChange={(p) => setReviewPage(p)} />
            )}
          </>
        )}
      </Card>

      {/* Related Books Section */}
      {relatedBooks.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Có thể bạn cũng thích
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Các tựa sách cùng thể loại, tác giả và nhà xuất bản
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {relatedBooks.map((item) => (
              <BookCard key={item.id} book={item} onAddToCart={handleRelatedAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="md:hidden fixed bottom-[56px] left-0 right-0 z-30 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-3xs text-slate-500">Giá bán</p>
          <p className="text-sm font-bold text-blue-600 tabular-nums">
            {formatVND(book.salePrice)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}
          >
            Thêm vào giỏ
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            leftIcon={<Zap className="w-3.5 h-3.5" />}
          >
            Mua ngay
          </Button>
        </div>
      </div>

      {/* Review Modal */}
      <WriteReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        bookId={book.id}
        bookSlug={book.slug}
        bookTitle={book.title}
      />
    </div>
  );
};
