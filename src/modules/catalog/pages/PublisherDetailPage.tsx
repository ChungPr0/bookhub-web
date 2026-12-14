import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Building2, BookOpen, Globe, MapPin, ArrowRight } from 'lucide-react';
import { usePublisherDetailQuery } from '../hooks/useCatalogQueries';
import { useAddToCartMutation } from '@/modules/cart/hooks/useCartQueries';
import { BookCard } from '../components/BookCard';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { BookCardDto } from '../types/catalog.types';

export const PublisherDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: publisher, isLoading, isError } = usePublisherDetailQuery(slug);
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
      stockQuantity: 99,
      inStock: book.stockStatus !== 'OUT_OF_STOCK',
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !publisher) {
    return (
      <EmptyState
        title="Không tìm thấy nhà xuất bản"
        description="Nhà xuất bản bạn tìm kiếm không tồn tại hoặc đường dẫn không chính xác."
        actionLabel="Xem danh sách nhà xuất bản"
        onAction={() => navigate('/publishers')}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <Breadcrumb
        items={[{ label: 'Nhà xuất bản', to: '/publishers' }, { label: publisher.name }]}
      />

      {/* Publisher Profile Card */}
      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <Building2 className="w-8 h-8" />
        </div>

        <div className="flex-1 space-y-3 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {publisher.name}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 mt-1">
                <BookOpen className="w-4 h-4" />
                <span>{publisher.bookCount} ấn phẩm đang bán</span>
              </p>
            </div>
            <Link
              to={`/books?publisherSlug=${encodeURIComponent(publisher.slug)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline shrink-0"
            >
              Xem tất cả ấn phẩm <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            {publisher.address && (
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{publisher.address}</span>
              </p>
            )}
            {publisher.website && (
              <p className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                <a
                  href={publisher.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {publisher.website}
                </a>
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Top Books */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 truncate">
              Ấn phẩm của {publisher.name}
            </h2>
            <p className="text-xs text-slate-500">Các tựa sách được độc giả yêu thích nhất</p>
          </div>
          <Link
            to={`/books?publisherSlug=${encodeURIComponent(publisher.slug)}`}
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 shrink-0"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {publisher.topBooks && publisher.topBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {publisher.topBooks.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Chưa có ấn phẩm nào đang bán"
            description="Các ấn phẩm của nhà xuất bản này sẽ sớm được cập nhật."
          />
        )}
      </section>
    </div>
  );
};
