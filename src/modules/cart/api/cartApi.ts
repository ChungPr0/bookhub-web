import { axiosClient } from '@/core/http/axiosClient';
import { PageResponse } from '@/core/types/api.types';
import {
  AddToCartRequest,
  CartApiResponse,
  CartMergeResponse,
  MergeCartRequest,
  UpdateCartItemRequest,
  WishlistActionResponse,
  WishlistFilterParams,
  WishlistItemDto,
} from '../types/cart.types';

export const cartApi = {
  // CRT-01: Lấy thông tin chi tiết giỏ hàng hiện tại
  getCart: async (): Promise<CartApiResponse> => {
    const res = await axiosClient.get<CartApiResponse>('/me/cart');
    return res.data;
  },

  // CRT-02: Thêm sách vào giỏ hàng
  addItem: async (payload: AddToCartRequest): Promise<CartApiResponse> => {
    const res = await axiosClient.post<CartApiResponse>('/me/cart/items', payload);
    return res.data;
  },

  // CRT-03: Cập nhật số lượng chốt cuối của một cuốn sách (PATCH theo bookId)
  updateItem: async (bookId: number, payload: UpdateCartItemRequest): Promise<CartApiResponse> => {
    const res = await axiosClient.patch<CartApiResponse>(`/me/cart/items/${bookId}`, payload);
    return res.data;
  },

  // CRT-04: Xóa một cuốn sách khỏi giỏ hàng (DELETE theo bookId)
  removeItem: async (bookId: number): Promise<CartApiResponse> => {
    const res = await axiosClient.delete<CartApiResponse>(`/me/cart/items/${bookId}`);
    return res.data;
  },

  // CRT-05: Xóa nhiều cuốn sách được chọn khỏi giỏ hàng
  removeItems: async (bookIds: number[]): Promise<CartApiResponse> => {
    const res = await axiosClient.delete<CartApiResponse>('/me/cart/items', {
      params: { bookIds: bookIds.join(',') },
    });
    return res.data;
  },

  // CRT-06: Xóa sạch toàn bộ giỏ hàng
  clearCart: async (): Promise<CartApiResponse> => {
    const res = await axiosClient.delete<CartApiResponse>('/me/cart');
    return res.data;
  },

  // CRT-07: Gộp giỏ hàng vãng lai từ LocalStorage vào tài khoản
  mergeCart: async (payload: MergeCartRequest): Promise<CartMergeResponse> => {
    const res = await axiosClient.post<CartMergeResponse>('/me/cart/merge', payload);
    return res.data;
  },

  // WSH-01: Lấy danh sách sách yêu thích có lọc & phân trang
  getWishlist: async (params: WishlistFilterParams = {}): Promise<PageResponse<WishlistItemDto>> => {
    const res = await axiosClient.get<PageResponse<WishlistItemDto>>('/me/wishlist', {
      params: {
        keyword: params.keyword || undefined,
        categoryId: params.categoryId,
        inStockOnly: params.inStockOnly ? true : undefined,
        page: params.page ?? 0,
        size: params.size ?? 20,
        sort: params.sort ?? 'createdAt,desc',
      },
    });
    return res.data;
  },

  // WSH-02: Thêm một cuốn sách vào danh sách yêu thích (PUT idempotent)
  addToWishlist: async (bookId: number): Promise<WishlistActionResponse> => {
    const res = await axiosClient.put<WishlistActionResponse>(`/me/wishlist/${bookId}`);
    return res.data;
  },

  // WSH-03: Xóa cuốn sách khỏi danh sách yêu thích (DELETE idempotent)
  removeFromWishlist: async (bookId: number): Promise<WishlistActionResponse> => {
    const res = await axiosClient.delete<WishlistActionResponse>(`/me/wishlist/${bookId}`);
    return res.data;
  },
};
