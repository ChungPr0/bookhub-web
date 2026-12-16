import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Star, X, SlidersHorizontal } from 'lucide-react';
import {
  useBooksQuery,
  useCatalogBaseFacetsQuery,
  useCategoryDetailQuery,
  useCategoryTreeQuery,
} from '../hooks/useCatalogQueries';
import { useAddToCartMutation } from '@/modules/cart/hooks/useCartQueries';
import { BookCard } from '../components/BookCard';
import { BookCardSkeleton } from '../components/BookCardSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Drawer } from '@/components/ui/Drawer';
import { formatVND } from '@/core/utils/currency';
import { cn } from '@/core/utils/cn';
import {
  BookCardDto,
  BookFilterParams,
  BookSortOption,
  CoverType,
} from '../types/catalog.types';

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

const DEFAULT_LANGUAGES = ['VI', 'EN'];

const COVER_LABELS: Record<string, string> = {
  PAPERBACK: 'Bìa mềm',
  HARDCOVER: 'Bìa cứng',
};

const DEFAULT_COVER_TYPES: CoverType[] = ['PAPERBACK', 'HARDCOVER'];

export const BookCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const addToCartMutation = useAddToCartMutation();

  const filters: BookFilterParams = useMemo(() => {
    const keyword = searchParams.get('keyword') || searchParams.get('search') || undefined;
    const categorySlug = searchParams.get('categorySlug') || undefined;
    const authorSlug = searchParams.get('authorSlug') || undefined;
    const publisherSlug = searchParams.get('publisherSlug') || undefined;
    const language = searchParams.get('language') || undefined;
    const coverType = (searchParams.get('coverType') as CoverType) || undefined;
    const priceFrom = searchParams.get('priceFrom')
      ? Number(searchParams.get('priceFrom'))
      : undefined;
    const priceTo = searchParams.get('priceTo') ? Number(searchParams.get('priceTo')) : undefined;
    const minRating = searchParams.get('minRating')
      ? Number(searchParams.get('minRating'))
      : undefined;
    const inStockOnly = searchParams.get('inStockOnly') === 'true' ? true : undefined;
    const sort =
      (searchParams.get('sort') as BookSortOption) ||
      (keyword ? 'relevance' : 'createdAt,desc');
    const page = searchParams.get('page') ? Number(searchParams.get('page')) : 0;

    return {
      keyword,
      categorySlug,
      authorSlug,
      publisherSlug,
      language,
      coverType,
      priceFrom,
      priceTo,
      minRating,
      inStockOnly,
      sort,
      page,
      size: 12,
    };
  }, [searchParams]);

  const { data, isLoading } = useBooksQuery(filters);
  const { data: baseFacets } = useCatalogBaseFacetsQuery();
  const { data: categories = [] } = useCategoryTreeQuery();
  const { data: categoryDetail } = useCategoryDetailQuery(filters.categorySlug);

  const selectedLanguages = useMemo(
    () => (filters.language ? filters.language.split(',').filter(Boolean) : []),
    [filters.language]
  );

  const updateFilters = (newParams: Partial<BookFilterParams>) => {
    const updated = new URLSearchParams(searchParams);
    updated.delete('search');
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '') {
        updated.delete(key);
      } else {
        updated.set(key, String(val));
      }
    });
    if (!('page' in newParams)) {
      updated.set('page', '0');
    }
    setSearchParams(updated);
  };

  const toggleLanguage = (langCode: string) => {
    const next = selectedLanguages.includes(langCode)
      ? selectedLanguages.filter((l) => l !== langCode)
      : [...selectedLanguages, langCode];
    updateFilters({ language: next.length > 0 ? next.join(',') : undefined });
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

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

  const books = data?.items || [];
  const pageMetadata = data?.page;
  const facets = data?.facets;

  const priceRangeOptions = useMemo(() => {
    const currentRanges = facets?.priceRanges;
    if (currentRanges && currentRanges.length > 0) {
      return currentRanges;
    }
    const fallbackRanges = baseFacets?.priceRanges;
    if (fallbackRanges && fallbackRanges.length > 0) {
      return fallbackRanges.map((r) => ({ ...r, count: 0 }));
    }
    return [];
  }, [facets, baseFacets]);

  const languageOptions = useMemo(() => {
    const currentCounts = new Map<string, number>();
    facets?.languages?.forEach((l) => currentCounts.set(l.value, l.count));

    const orderedCodes: string[] = [];
    const seen = new Set<string>();
    const addCode = (code?: string) => {
      if (!code || seen.has(code)) return;
      seen.add(code);
      orderedCodes.push(code);
    };

    DEFAULT_LANGUAGES.forEach(addCode);
    baseFacets?.languages?.forEach((l) => addCode(l.value));
    facets?.languages?.forEach((l) => addCode(l.value));
    selectedLanguages.forEach(addCode);

    const hasLanguageFilter = selectedLanguages.length > 0;
    return orderedCodes.map((code) => {
      const checked = selectedLanguages.includes(code);
      const count = currentCounts.has(code)
        ? currentCounts.get(code)
        : hasLanguageFilter && !checked
          ? undefined
          : 0;
      return {
        value: code,
        label: LANGUAGE_LABELS[code] || code,
        count,
      };
    });
  }, [facets, baseFacets, selectedLanguages]);

  const coverTypeOptions = useMemo(() => {
    const currentCounts = new Map<string, number>();
    facets?.coverTypes?.forEach((ct) => currentCounts.set(ct.value, ct.count));

    const orderedCodes: string[] = [];
    const seen = new Set<string>();
    const addCode = (code?: string) => {
      if (!code || seen.has(code)) return;
      seen.add(code);
      orderedCodes.push(code);
    };

    DEFAULT_COVER_TYPES.forEach(addCode);
    baseFacets?.coverTypes?.forEach((ct) => addCode(ct.value));
    facets?.coverTypes?.forEach((ct) => addCode(ct.value));
    if (filters.coverType) addCode(filters.coverType);

    const hasCoverFilter = Boolean(filters.coverType);
    return [
      { label: 'Tất cả loại bìa', value: '' },
      ...orderedCodes.map((code) => {
        const baseLabel = COVER_LABELS[code] || code;
        const isSelected = filters.coverType === code;
        const count = currentCounts.has(code)
          ? currentCounts.get(code)
          : hasCoverFilter && !isSelected
            ? undefined
            : 0;
        return {
          label: count !== undefined ? `${baseLabel} (${count})` : baseLabel,
          value: code,
        };
      }),
    ];
  }, [facets, baseFacets, filters.coverType]);

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (filters.keyword) {
    activeChips.push({
      key: 'keyword',
      label: `Từ khóa: "${filters.keyword}"`,
      onRemove: () => updateFilters({ keyword: undefined }),
    });
  }
  if (filters.categorySlug) {
    activeChips.push({
      key: 'category',
      label: `Danh mục: ${categoryDetail?.name || filters.categorySlug}`,
      onRemove: () => updateFilters({ categorySlug: undefined }),
    });
  }
  if (filters.authorSlug) {
    activeChips.push({
      key: 'author',
      label: `Tác giả: ${filters.authorSlug}`,
      onRemove: () => updateFilters({ authorSlug: undefined }),
    });
  }
  if (filters.publisherSlug) {
    activeChips.push({
      key: 'publisher',
      label: `NXB: ${filters.publisherSlug}`,
      onRemove: () => updateFilters({ publisherSlug: undefined }),
    });
  }
  if (filters.priceFrom !== undefined || filters.priceTo !== undefined) {
    const priceLabel =
      filters.priceFrom !== undefined && filters.priceTo !== undefined
        ? `Giá: ${formatVND(filters.priceFrom)} – ${formatVND(filters.priceTo)}`
        : filters.priceFrom !== undefined
          ? `Giá từ ${formatVND(filters.priceFrom)}`
          : `Giá dưới ${formatVND(filters.priceTo!)}`;
    activeChips.push({
      key: 'price',
      label: priceLabel,
      onRemove: () => updateFilters({ priceFrom: undefined, priceTo: undefined }),
    });
  }
  if (selectedLanguages.length > 0) {
    activeChips.push({
      key: 'language',
      label: `Ngôn ngữ: ${selectedLanguages.map((l) => LANGUAGE_LABELS[l] || l).join(', ')}`,
      onRemove: () => updateFilters({ language: undefined }),
    });
  }
  if (filters.coverType) {
    activeChips.push({
      key: 'cover',
      label: `Bìa: ${COVER_LABELS[filters.coverType] || filters.coverType}`,
      onRemove: () => updateFilters({ coverType: undefined }),
    });
  }
  if (filters.minRating) {
    activeChips.push({
      key: 'rating',
      label: `Từ ${filters.minRating} sao`,
      onRemove: () => updateFilters({ minRating: undefined }),
    });
  }
  if (filters.inStockOnly) {
    activeChips.push({
      key: 'stock',
      label: 'Chỉ sách còn hàng',
      onRemove: () => updateFilters({ inStockOnly: undefined }),
    });
  }

  const breadcrumbItems = [
    { label: 'Kho sách', to: categoryDetail ? '/books' : undefined },
    ...(categoryDetail
      ? categoryDetail.breadcrumb.map((bc, idx) => ({
          label: bc.name,
          to:
            idx < categoryDetail.breadcrumb.length - 1
              ? `/books?categorySlug=${encodeURIComponent(bc.slug)}`
              : undefined,
        }))
      : []),
  ];

  const pageTitle = filters.keyword
    ? `Kết quả cho "${filters.keyword}"`
    : categoryDetail
      ? categoryDetail.name
      : 'Kho sách';

  const pageDescription = categoryDetail?.description
    ? `${categoryDetail.description}${
        pageMetadata ? ` • ${pageMetadata.totalElements.toLocaleString('vi-VN')} tác phẩm` : ''
      }`
    : pageMetadata
      ? `${pageMetadata.totalElements.toLocaleString('vi-VN')} tác phẩm phù hợp`
      : 'Đang tải danh sách...';

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* Category Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-800 block">Danh mục</label>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => updateFilters({ categorySlug: undefined })}
            className={cn(
              'w-full text-left text-xs px-3 py-2 rounded-lg transition-colors duration-150 cursor-pointer',
              !filters.categorySlug
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            Tất cả danh mục
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilters({ categorySlug: cat.slug })}
              className={cn(
                'w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors duration-150 cursor-pointer',
                filters.categorySlug === cat.slug
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              )}
            >
              <span className="truncate">{cat.name}</span>
              {cat.bookCount > 0 && (
                <span className="text-3xs text-slate-400 tabular-nums shrink-0">
                  ({cat.bookCount})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-800 block">Khoảng giá (₫)</label>
        {priceRangeOptions.length > 0 && (
          <div className="space-y-1">
            {priceRangeOptions.map((range, idx) => {
              const isSelected =
                filters.priceFrom === (range.from ?? undefined) &&
                filters.priceTo === (range.to ?? undefined);
              const label =
                range.from === 0 && range.to
                  ? `Dưới ${formatVND(range.to)}`
                  : range.from && range.to
                    ? `${formatVND(range.from)} – ${formatVND(range.to)}`
                    : range.from
                      ? `Trên ${formatVND(range.from)}`
                      : 'Tất cả';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    updateFilters(
                      isSelected
                        ? { priceFrom: undefined, priceTo: undefined }
                        : {
                            priceFrom: range.from ?? undefined,
                            priceTo: range.to ?? undefined,
                          }
                    )
                  }
                  className={cn(
                    'w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors duration-150 cursor-pointer',
                    isSelected
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <span className="tabular-nums">{label}</span>
                  <span className="text-3xs text-slate-400 tabular-nums">({range.count})</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Input
            key={`from-${filters.priceFrom ?? ''}`}
            type="number"
            placeholder="Từ (₫)"
            defaultValue={filters.priceFrom ?? ''}
            onBlur={(e) =>
              updateFilters({ priceFrom: e.target.value ? Number(e.target.value) : undefined })
            }
          />
          <Input
            key={`to-${filters.priceTo ?? ''}`}
            type="number"
            placeholder="Đến (₫)"
            defaultValue={filters.priceTo ?? ''}
            onBlur={(e) =>
              updateFilters({ priceTo: e.target.value ? Number(e.target.value) : undefined })
            }
          />
        </div>
      </div>

      {/* Languages Facet */}
      {languageOptions.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-800 block">Ngôn ngữ</label>
          <div className="space-y-2">
            {languageOptions.map((lang) => {
              const checked = selectedLanguages.includes(lang.value);
              return (
                <div key={lang.value} className="flex items-center justify-between gap-2">
                  <Checkbox
                    checked={checked}
                    onChange={() => toggleLanguage(lang.value)}
                    label={lang.label}
                  />
                  {lang.count !== undefined && (
                    <span className="text-3xs text-slate-400 tabular-nums shrink-0">
                      ({lang.count})
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cover Type */}
      <div className="pt-4 border-t border-slate-100">
        <Select
          label="Hình thức bìa"
          value={filters.coverType || ''}
          onChange={(e) => updateFilters({ coverType: (e.target.value as CoverType) || undefined })}
          options={coverTypeOptions}
        />
      </div>

      {/* Minimum Rating Filter */}
      <div className="space-y-1.5 pt-4 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-800 block">Đánh giá tối thiểu</label>
        <div className="space-y-1">
          {[5, 4, 3].map((stars) => {
            const active = filters.minRating === stars;
            return (
              <button
                key={stars}
                type="button"
                onClick={() => updateFilters({ minRating: active ? undefined : stars })}
                className={cn(
                  'w-full flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-colors duration-150 cursor-pointer',
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: stars }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span>{stars === 5 ? '5 sao' : `Từ ${stars} sao`}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* In Stock Toggle */}
      <div className="pt-4 border-t border-slate-100">
        <Checkbox
          checked={Boolean(filters.inStockOnly)}
          onChange={(e) => updateFilters({ inStockOnly: e.target.checked ? true : undefined })}
          label="Chỉ sách còn hàng"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title={pageTitle}
        description={pageDescription}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden"
              leftIcon={<SlidersHorizontal className="w-4 h-4" />}
            >
              Bộ lọc
              {activeChips.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-md bg-blue-600 text-white text-3xs font-bold tabular-nums">
                  {activeChips.length}
                </span>
              )}
            </Button>
            <div className="w-48">
              <Select
                aria-label="Sắp xếp sách"
                value={filters.sort || 'createdAt,desc'}
                onChange={(e) => updateFilters({ sort: e.target.value as BookSortOption })}
                options={[
                  ...(filters.keyword ? [{ label: 'Liên quan nhất', value: 'relevance' }] : []),
                  { label: 'Mới phát hành', value: 'createdAt,desc' },
                  { label: 'Bán chạy nhất', value: 'soldCount,desc' },
                  { label: 'Giá tăng dần', value: 'salePrice,asc' },
                  { label: 'Giá giảm dần', value: 'salePrice,desc' },
                  { label: 'Đánh giá cao nhất', value: 'avgRating,desc' },
                ]}
              />
            </div>
          </>
        }
      />

      {/* Subcategories Bar */}
      {categoryDetail?.children && categoryDetail.children.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categoryDetail.children.map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => updateFilters({ categorySlug: child.slug })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/70 text-xs font-semibold text-slate-700 transition-colors duration-150 cursor-pointer max-w-[240px]"
            >
              <span className="truncate">{child.name}</span>
              <span className="text-3xs text-slate-400 tabular-nums shrink-0">
                ({child.bookCount})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-2xs font-semibold text-slate-500">Đang lọc:</span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-2xs max-w-[260px]"
              title={chip.label}
            >
              <span className="truncate">{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                className="p-0.5 rounded hover:bg-blue-100 transition-colors duration-150 cursor-pointer shrink-0"
                aria-label={`Bỏ lọc ${chip.label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-2xs text-rose-600 hover:underline font-semibold ml-1 cursor-pointer"
          >
            Xóa tất cả
          </button>
        </div>
      )}

      {/* Main Grid: Sticky Desktop Sidebar + Book Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-22">
          <Card className="p-4 sm:p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Filter className="w-4 h-4 text-blue-600" /> Bộ lọc
              </div>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-2xs font-semibold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Đặt lại
                </button>
              )}
            </div>
            {renderFilterControls()}
          </Card>
        </aside>

        {/* Book Grid */}
        <div className="lg:col-span-9 space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <BookCardSkeleton key={i} />
              ))}
            </div>
          ) : books.length === 0 ? (
            <EmptyState
              title="Không tìm thấy sách phù hợp"
              description="Thử từ khóa khác hoặc gỡ bớt tiêu chí lọc để khám phá thêm."
              actionLabel="Xóa bộ lọc"
              onAction={handleClearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
                ))}
              </div>

              {pageMetadata && pageMetadata.totalPages > 1 && (
                <Pagination
                  page={pageMetadata}
                  onPageChange={(newPage) => updateFilters({ page: newPage })}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        side="left"
        size="sm"
        title="Bộ lọc"
        footer={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                handleClearFilters();
                setIsMobileFilterOpen(false);
              }}
            >
              Xóa bộ lọc
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => setIsMobileFilterOpen(false)}
            >
              Xem kết quả
            </Button>
          </div>
        }
      >
        {renderFilterControls()}
      </Drawer>
    </div>
  );
};
