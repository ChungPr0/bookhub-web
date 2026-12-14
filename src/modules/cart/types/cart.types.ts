import { StockStatus } from '@/modules/catalog/types/catalog.types';

export type CartItemAvailability =
  | 'AVAILABLE'
  | 'INSUFFICIENT_STOCK'
  | 'OUT_OF_STOCK'
  | 'UNAVAILABLE';

export type CartMergeResult = 'ADDED' | 'MERGED' | 'ADJUSTED' | 'SKIPPED';

export interface CartItemAuthorDto {
  id: number;
  name: string;
}

export interface CartItemResponse {
  bookId: number;
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
  authors: CartItemAuthorDto[];
  originalPrice: number;
  salePrice: number;
  quantity: number;
  lineTotal: number;
  availability: CartItemAvailability;
  maxPurchasableQuantity: number;
  addedAt?: string;
}

export interface CartSummaryResponse {
  itemCount: number;
  totalQuantity: number;
  subtotal: number;
  selectableSubtotal: number;
  hasUnavailableItems: boolean;
}

export interface CartApiResponse {
  cartId: number | null;
  items: CartItemResponse[];
  summary: CartSummaryResponse;
  updatedAt?: string;
}

/**
 * UI-enriched cart item (exact BE CartItemResponse + client selection state & safe display aliases)
 */
export interface CartItemDto extends CartItemResponse {
  selected: boolean;
  isSelectable: boolean;
  // Derived display helpers
  itemId: number;
  authorName: string;
  primaryImageUrl: string;
  listPrice: number;
  stockQuantity: number;
  inStock: boolean;
}

export interface CartResponse {
  cartId: number | null;
  items: CartItemDto[];
  summary: CartSummaryResponse;
  updatedAt?: string;
  // Derived totals based on currently selected items
  totalItems: number;
  selectedCount: number;
  selectedBookIds: number[];
  selectableSubtotal: number;
  grandTotal: number;
}

export interface AddToCartRequest {
  bookId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface MergeCartRequest {
  items: Array<{
    bookId: number;
    quantity: number;
  }>;
}

export interface CartMergeReportItem {
  bookId: number;
  requestedQuantity: number;
  mergedQuantity: number;
  result: CartMergeResult;
  reason?: string | null;
}

export interface CartMergeResponse {
  cart: CartApiResponse;
  mergeReport: CartMergeReportItem[];
}

export interface WishlistFilterParams {
  keyword?: string;
  categoryId?: number;
  inStockOnly?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}

export interface WishlistItemDto {
  id: number; // Book ID per BE WishlistItemResponse
  title: string;
  slug: string;
  thumbnailUrl?: string | null;
  authors: CartItemAuthorDto[];
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  avgRating: number;
  reviewCount: number;
  stockStatus: StockStatus;
  isBestSeller: boolean;
  addedAt: string;
}

export interface WishlistActionResponse {
  bookId: number;
  isInWishlist: boolean;
}
