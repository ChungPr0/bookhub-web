import { PageMetadata } from '@/core/types/api.types';

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
export type CoverType = 'PAPERBACK' | 'HARDCOVER';
export type MediaFolder = 'BOOKS' | 'AUTHORS' | 'AVATARS' | 'BANNERS';

export type BookSortOption =
  | 'relevance'
  | 'createdAt,desc'
  | 'salePrice,asc'
  | 'salePrice,desc'
  | 'soldCount,desc'
  | 'avgRating,desc';

// ==========================================
// 1. CATEGORIES (CAT-01, CAT-02)
// ==========================================
export interface CategorySummaryDto {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryBreadcrumbItem {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryChildDto {
  id: number;
  name: string;
  slug: string;
  bookCount: number;
}

export interface CategoryNode {
  id: number;
  name: string;
  slug: string;
  bookCount: number;
  children?: CategoryNode[];
}

export interface CategoryDetailDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  bookCount: number;
  breadcrumb: CategoryBreadcrumbItem[];
  children: CategoryChildDto[];
}

// ==========================================
// 2. AUTHORS (AUT-01, AUT-02)
// ==========================================
export interface AuthorSummaryDto {
  id: number;
  name: string;
  slug: string;
}

export interface AuthorCardDto {
  id: number;
  name: string;
  slug: string;
  avatarUrl?: string | null;
  bookCount: number;
}

export interface AuthorDetailDto {
  id: number;
  name: string;
  slug: string;
  biography?: string | null;
  avatarUrl?: string | null;
  bookCount: number;
  topBooks: BookCardDto[];
}

// ==========================================
// 3. PUBLISHERS (PUB-01, PUB-02)
// ==========================================
export interface PublisherSummaryDto {
  id: number;
  name: string;
  slug: string;
}

export interface PublisherCardDto {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  website?: string | null;
  bookCount: number;
}

export interface PublisherDetailDto {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  website?: string | null;
  bookCount: number;
  topBooks: BookCardDto[];
}

// ==========================================
// 4. BOOKS DISCOVERY (BOK-01 .. BOK-07)
// ==========================================
export interface BookCardDto {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
  authors: AuthorSummaryDto[];
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  avgRating: number;
  reviewCount: number;
  soldCount: number;
  stockStatus: StockStatus;
  isBestSeller: boolean;
}

export type BookSummaryDto = BookCardDto;

export interface BookImageDto {
  id: number;
  url: string;
  sortOrder: number;
}

export interface RatingSummaryDto {
  avgRating: number;
  reviewCount: number;
  distribution: Record<string, number>;
}

export interface BookDetailDto {
  id: number;
  isbn?: string | null;
  title: string;
  slug: string;
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  stockStatus: StockStatus;
  maxPurchasableQuantity: number;
  isBestSeller: boolean;
  isInWishlist: boolean;
  authors: AuthorSummaryDto[];
  translator?: string | null;
  publisher?: PublisherSummaryDto | null;
  category?: CategorySummaryDto | null;
  breadcrumb: CategoryBreadcrumbItem[];
  publicationYear?: number | null;
  language?: string | null;
  pageCount?: number | null;
  coverType?: CoverType | null;
  dimensions?: string | null;
  weightGram?: number | null;
  images: BookImageDto[];
  description?: string | null;
  ratingSummary?: RatingSummaryDto | null;
  soldCount: number;
  createdAt?: string;
}

export interface BookFilterParams {
  keyword?: string;
  categorySlug?: string;
  authorSlug?: string;
  publisherSlug?: string;
  language?: string;
  coverType?: CoverType;
  priceFrom?: number;
  priceTo?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sort?: BookSortOption;
  page?: number;
  size?: number;
}

export interface FacetItemDto {
  value: string;
  count: number;
}

export interface PriceRangeFacetDto {
  from: number | null;
  to: number | null;
  count: number;
}

export interface BookFacetsDto {
  languages: FacetItemDto[];
  coverTypes: FacetItemDto[];
  priceRanges: PriceRangeFacetDto[];
}

export interface BookSearchResponse {
  items: BookCardDto[];
  page: PageMetadata;
  facets: BookFacetsDto;
}

export interface BookSuggestItemDto {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
  salePrice: number;
  authors: AuthorSummaryDto[];
}

export interface BookSuggestResponse {
  books: BookSuggestItemDto[];
  authors: AuthorSummaryDto[];
  categories: CategorySummaryDto[];
  keywords: string[];
}

// ==========================================
// 5. PUBLIC BOOK REVIEWS (BOK-07)
// ==========================================
export interface ReviewCustomerDto {
  displayName: string;
  avatarUrl?: string | null;
  tier?: string | null;
}

export interface ReviewAdminReplyDto {
  content: string;
  repliedAt: string;
}

export interface BookReviewDto {
  id: number;
  rating: number;
  content?: string | null;
  customer: ReviewCustomerDto;
  isVerifiedPurchase: boolean;
  adminReply?: ReviewAdminReplyDto | null;
  createdAt: string;
}

export type ReviewDto = BookReviewDto;

export interface BookReviewFilterParams {
  rating?: number;
  hasContent?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export interface CreateReviewRequest {
  orderCode?: string;
  bookId: number;
  rating: number;
  content?: string;
  comment?: string;
  imageUrls?: string[];
}

// ==========================================
// 6. MEDIA UPLOAD PIPELINE (MED-01, MED-02)
// ==========================================
export interface MediaUploadResponse {
  url: string;
  thumbnailUrl: string;
  fileName: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  mimeType: string;
}

export interface MediaBatchItemResponse {
  sortOrder: number;
  url: string;
  thumbnailUrl: string;
  fileName: string;
  fileSizeBytes: number;
  width: number;
  height: number;
}

export interface MediaBatchUploadResponse {
  totalUploaded: number;
  items: MediaBatchItemResponse[];
}

// ==========================================
// 7. ADMIN BOOK SCAFFOLD TYPES (To be upgraded in Phase 5)
// ==========================================
export interface AdminBookDto {
  id: number;
  title: string;
  isbn: string;
  authorName: string;
  publisherName: string;
  categoryName: string;
  listPrice: number;
  salePrice: number;
  stockQuantity: number;
  status: 'ACTIVE' | 'INACTIVE';
  primaryImageUrl: string;
  createdAt: string;
}

export interface CreateAdminBookRequest {
  title: string;
  isbn: string;
  authorName: string;
  publisherName: string;
  categoryId: number;
  listPrice: number;
  salePrice: number;
  stockQuantity: number;
  description: string;
  pageCount: number;
  coverFormat: 'PAPERBACK' | 'HARDCOVER';
  publicationYear: number;
  imageUrls: string[];
}
