import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Award,
  ArrowRight,
  Users,
  Building2,
  BookOpen,
} from 'lucide-react';
import { BookCard } from '../components/BookCard';
import { BookCardSkeleton } from '../components/BookCardSkeleton';
import {
  useBestSellersQuery,
  useNewArrivalsQuery,
  useCategoryTreeQuery,
} from '../hooks/useCatalogQueries';
import { useAddToCartMutation } from '@/modules/cart/hooks/useCartQueries';
import { BookCardDto } from '../types/catalog.types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const FALLBACK_HERO_COVER = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600';

export const HomePage: React.FC = () => {
  const { data: bestSellers = [], isLoading: isLoadingBestSellers } = useBestSellersQuery({
    limit: 10,
  });
  const { data: newArrivals = [], isLoading: isLoadingNewArrivals } = useNewArrivalsQuery({
    limit: 10,
  });
  const { data: categories = [] } = useCategoryTreeQuery();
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

  const heroFeatured = bestSellers.slice(0, 3);

  return (
    <div className="space-y-10 pb-12">
      {/* Light Blue-White Hero Card */}
      <section className="rounded-xl bg-blue-50/70 border border-blue-100 px-6 py-8 sm:px-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-white text-blue-700 border border-blue-200">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              BookHub Official
            </span>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              Nhà sách trực tuyến chính hãng
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Hàng ngàn đầu sách văn học, kinh tế, kỹ năng và công nghệ bản quyền từ các nhà xuất
              bản uy tín — đóng gói cẩn thận, giao nhanh toàn quốc.
            </p>

            <div className="pt-1 flex flex-wrap gap-2.5 justify-center lg:justify-start">
              <Link to="/books">
                <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Xem kho sách
                </Button>
              </Link>
              <Link to="/books?sort=soldCount,desc">
                <Button variant="outline">Sách bán chạy</Button>
              </Link>
            </div>
          </div>

          {/* Flat Neat 3-Book Showcase */}
          <div className="lg:col-span-5 hidden lg:grid grid-cols-3 gap-3 items-end">
            {heroFeatured.length >= 3 ? (
              heroFeatured.map((book) => (
                <Link
                  key={book.id}
                  to={`/books/${book.slug}`}
                  className="block rounded-xl overflow-hidden bg-white border border-slate-200 hover:border-blue-400 transition-colors duration-150 p-1.5"
                >
                  <div className="aspect-3/4 w-full overflow-hidden rounded-lg bg-slate-100">
                    <img
                      src={book.thumbnailUrl || FALLBACK_HERO_COVER}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-3 flex justify-center">
                <div className="w-44 rounded-xl overflow-hidden bg-white border border-slate-200 p-1.5">
                  <img
                    src={FALLBACK_HERO_COVER}
                    alt="BookHub Featured"
                    className="w-full aspect-3/4 object-cover rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column Service Assurance Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            icon: <ShieldCheck className="w-5 h-5" />,
            title: '100% Sách Bản Quyền',
            desc: 'Nhập trực tiếp từ các NXB uy tín',
          },
          {
            icon: <Truck className="w-5 h-5" />,
            title: 'Miễn Phí Vận Chuyển',
            desc: 'Cho mọi đơn hàng từ 300.000 ₫',
          },
          {
            icon: <RefreshCcw className="w-5 h-5" />,
            title: 'Đổi Trả Trong 7 Ngày',
            desc: 'Hỗ trợ 1-đổi-1 nếu có lỗi in ấn',
          },
          {
            icon: <Award className="w-5 h-5" />,
            title: 'Tích Điểm Thành Viên',
            desc: 'Đổi điểm giảm giá & thăng hạng',
          },
        ].map((item) => (
          <Card key={item.title} className="flex items-center gap-3.5 p-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{item.title}</h4>
              <p className="text-2xs text-slate-500 mt-0.5 truncate">{item.desc}</p>
            </div>
          </Card>
        ))}
      </section>

      {/* Quick Category Pills + Authors/Publishers Shortcuts */}
      {categories.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Danh mục nổi bật
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <Link
                to="/authors"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition-colors duration-150"
              >
                <Users className="w-3.5 h-3.5" /> Tác giả
              </Link>
              <Link
                to="/publishers"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition-colors duration-150"
              >
                <Building2 className="w-3.5 h-3.5" /> Nhà xuất bản
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.slice(0, 12).map((cat) => (
              <Link
                key={cat.id}
                to={`/books?categorySlug=${encodeURIComponent(cat.slug)}`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/70 transition-colors duration-150"
              >
                <span>{cat.name}</span>
                {cat.bookCount > 0 && (
                  <span className="text-3xs font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 tabular-nums">
                    {cat.bookCount}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers Shelf */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 border border-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Sách bán chạy
              </h2>
              <p className="text-xs text-slate-500">
                Những tác phẩm được độc giả BookHub yêu thích nhất
              </p>
            </div>
          </div>
          <Link
            to="/books?sort=soldCount,desc"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0 transition-colors duration-150"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {isLoadingBestSellers
            ? Array.from({ length: 5 }).map((_, i) => <BookCardSkeleton key={i} />)
            : bestSellers
                .slice(0, 10)
                .map((book) => (
                  <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
                ))}
        </div>
      </section>

      {/* New Arrivals Shelf */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 border border-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Sách mới
              </h2>
              <p className="text-xs text-slate-500">
                Cập nhật liên tục các ấn phẩm mới lên kệ mỗi tuần
              </p>
            </div>
          </div>
          <Link
            to="/books?sort=createdAt,desc"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0 transition-colors duration-150"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {isLoadingNewArrivals
            ? Array.from({ length: 5 }).map((_, i) => <BookCardSkeleton key={i} />)
            : newArrivals
                .slice(0, 10)
                .map((book) => (
                  <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
                ))}
        </div>
      </section>
    </div>
  );
};
