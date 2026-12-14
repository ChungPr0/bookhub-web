import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';
import { useAuthorDetailQuery } from '../hooks/useCatalogQueries';
import { useAddToCartMutation } from '@/modules/cart/hooks/useCartQueries';
import { BookCard } from '../components/BookCard';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { BookCardDto } from '../types/catalog.types';

export const AuthorDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: author, isLoading, isError } = useAuthorDetailQuery(slug);
  const addToCartMutation = useAddToCartMutation();

  const handleAddToCart = (book: BookCardDto) => {
    addToCartMutation.mutate({
      bookId: book.id,
      slug: book.slug,
      quantity: 1,
      title: book.title,
      authorName: book.authors?.map((a) => a.name).join(', ') || author?.name || '',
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
        <Card className="p-6 flex gap-6 items-center">
          <Skeleton className="w-24 h-24 rounded-full shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-7 w-1/3" />
            <Skeleton className="h-14 w-full" />
          </div>
        </Card>
      </div>
    );
  }

  if (isError || !author) {
    return (
      <EmptyState
        title="Không tìm thấy tác giả"
        description="Tác giả bạn tìm kiếm không tồn tại hoặc đường dẫn không hợp lệ."
        actionLabel="Xem danh sách tác giả"
        onAction={() => navigate('/authors')}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <Breadcrumb items={[{ label: 'Tác giả', to: '/authors' }, { label: author.name }]} />

      {/* Author Profile Card */}
      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-blue-50 text-blue-600 font-bold text-3xl flex items-center justify-center border border-blue-100 shrink-0">
          {author.avatarUrl ? (
            <img src={author.avatarUrl} alt={author.name} className="w-full h-full object-cover" />
          ) : (
            author.name.charAt(0).toUpperCase()
          )}
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {author.name}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 mt-1">
                <BookOpen className="w-4 h-4" />
                <span>{author.bookCount} tác phẩm đang bán</span>
              </p>
            </div>
            <Link
              to={`/books?authorSlug=${encodeURIComponent(author.slug)}`}
              className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-blue-600 hover:underline shrink-0"
            >
              Xem tất cả sách <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {author.biography ? (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {author.biography}
            </p>
          ) : (
            <p className="text-xs text-slate-400">Tiểu sử tác giả đang được cập nhật.</p>
          )}
        </div>
      </Card>

      {/* Top Books */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 truncate">
              Tác phẩm của {author.name}
            </h2>
            <p className="text-xs text-slate-500">Những cuốn sách nổi bật nhất của tác giả</p>
          </div>
          <Link
            to={`/books?authorSlug=${encodeURIComponent(author.slug)}`}
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 shrink-0"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {author.topBooks && author.topBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {author.topBooks.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Chưa có tác phẩm nào đang bán"
            description="Các tác phẩm của tác giả này sẽ sớm được cập nhật."
          />
        )}
      </section>
    </div>
  );
};
