import {
  AuthorSummaryDto,
  BookImageDto,
  CategorySummaryDto,
  CoverType,
  PublisherSummaryDto,
  StockStatus,
} from './catalog.types';

export type BookStatus = 'ACTIVE' | 'INACTIVE';

// ==========================================
// 1. ADMIN CATEGORIES (ACT-01 .. ACT-04)
// ==========================================
export interface AdminCategoryTreeDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: number | null;
  sortOrder: number;
  depth: number;
  bookCount: number;
  totalBookCount: number;
  children: AdminCategoryTreeDto[];
}

export interface AdminCategoryDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: number | null;
  sortOrder: number;
  depth?: number;
}

export interface SaveCategoryRequest {
  name: string;
  parentId?: number | null;
  description?: string;
  sortOrder?: number;
}

// ==========================================
// 2. ADMIN AUTHORS (AAU-01 .. AAU-05)
// ==========================================
export interface AdminAuthorDto {
  id: number;
  name: string;
  slug: string;
  avatarUrl?: string | null;
  bookCount: number;
  createdAt: string;
}

export interface AdminAuthorDetailDto extends AdminAuthorDto {
  biography?: string | null;
  updatedAt?: string | null;
}

export interface SaveAuthorRequest {
  name: string;
  biography?: string;
  avatarUrl?: string;
}

// ==========================================
// 3. ADMIN PUBLISHERS (APB-01 .. APB-05)
// ==========================================
export interface AdminPublisherDto {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  website?: string | null;
  bookCount: number;
  createdAt: string;
}

export interface AdminPublisherDetailDto extends AdminPublisherDto {
  updatedAt?: string | null;
}

export interface SavePublisherRequest {
  name: string;
  address?: string;
  website?: string;
}

// ==========================================
// 4. ADMIN BOOKS (ABK-01 .. ABK-06)
// ==========================================
export interface AdminBookFilterParams {
  keyword?: string;
  status?: BookStatus;
  categoryId?: number;
  page?: number;
  size?: number;
}

export interface AdminBookListItemDto {
  id: number;
  isbn?: string | null;
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
  authors: AuthorSummaryDto[];
  category?: CategorySummaryDto | null;
  publisher?: PublisherSummaryDto | null;
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  stockQuantity: number;
  stockStatus: StockStatus;
  status: BookStatus;
  soldCount: number;
  createdAt: string;
  version: number;
}

export interface AdminBookDetailDto {
  id: number;
  isbn?: string | null;
  title: string;
  slug: string;
  originalPrice: number;
  salePrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  status: BookStatus;
  authors: AuthorSummaryDto[];
  translator?: string | null;
  publisher: PublisherSummaryDto;
  category: CategorySummaryDto;
  publicationYear?: number | null;
  language: string;
  pageCount?: number | null;
  coverType: CoverType;
  dimensions?: string | null;
  weightGram?: number | null;
  images: BookImageDto[];
  description?: string | null;
  soldCount: number;
  version: number;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateBookPayload {
  isbn?: string;
  title: string;
  authorIds: number[];
  categoryId: number;
  publisherId: number;
  translator?: string;
  publicationYear?: number;
  language: string;
  pageCount?: number;
  coverType: CoverType;
  dimensions?: string;
  weightGram?: number;
  originalPrice: number;
  salePrice: number;
  description?: string;
  lowStockThreshold: number;
  status: BookStatus;
  images: string[];
}

export interface UpdateBookPayload extends CreateBookPayload {
  version: number;
}
