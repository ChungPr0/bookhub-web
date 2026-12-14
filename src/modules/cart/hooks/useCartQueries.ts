import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cartApi } from '../api/cartApi';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useCartStore, buildGuestCartApiResponse } from '../store/useCartStore';
import {
  AddToCartRequest,
  CartApiResponse,
  CartItemDto,
  CartResponse,
  UpdateCartItemRequest,
  WishlistFilterParams,
} from '../types/cart.types';

const enrichCartWithSelection = (
  raw: CartApiResponse,
  deselectedBookIds: number[]
): CartResponse => {
  const deselectedSet = new Set(deselectedBookIds);
  const items: CartItemDto[] = (raw.items || []).map((item) => {
    const isSelectable = item.availability === 'AVAILABLE';
    const selected = isSelectable && !deselectedSet.has(item.bookId);
    const authorName =
      item.authors && item.authors.length > 0
        ? item.authors.map((a) => a.name).join(', ')
        : 'Đang cập nhật';

    return {
      ...item,
      selected,
      isSelectable,
      itemId: item.bookId,
      authorName,
      primaryImageUrl: item.thumbnailUrl || '',
      listPrice: item.originalPrice,
      stockQuantity: item.maxPurchasableQuantity,
      inStock: isSelectable,
    };
  });

  const selectedItems = items.filter((i) => i.selected);
  const selectedBookIds = selectedItems.map((i) => i.bookId);
  const selectableSubtotal = selectedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const totalQuantity =
    raw.summary?.totalQuantity ?? items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = raw.summary?.subtotal ?? items.reduce((sum, i) => sum + i.lineTotal, 0);

  return {
    cartId: raw.cartId ?? null,
    items,
    summary: raw.summary || {
      itemCount: items.length,
      totalQuantity,
      subtotal,
      selectableSubtotal,
      hasUnavailableItems: items.some((i) => !i.isSelectable),
    },
    updatedAt: raw.updatedAt,
    totalItems: totalQuantity,
    selectedCount: selectedItems.length,
    selectedBookIds,
    selectableSubtotal,
    grandTotal: subtotal,
  };
};

export const useCartQuery = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const guestItems = useCartStore((state) => state.guestItems);
  const deselectedBookIds = useCartStore((state) => state.deselectedBookIds);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  const query = useQuery({
    queryKey: ['cart', canUseCustomerCart, canUseCustomerCart ? null : guestItems],
    queryFn: async (): Promise<CartApiResponse> => {
      if (canUseCustomerCart) {
        return await cartApi.getCart();
      }
      return buildGuestCartApiResponse(guestItems);
    },
    staleTime: 0,
  });

  const enrichedData = useMemo(() => {
    if (!query.data) return undefined;
    return enrichCartWithSelection(query.data, deselectedBookIds);
  }, [query.data, deselectedBookIds]);

  return {
    ...query,
    data: enrichedData,
  };
};

export const useAddToCartMutation = () => {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const addGuestItem = useCartStore((state) => state.addGuestItem);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useMutation({
    mutationFn: async (
      payload: AddToCartRequest & {
        slug?: string;
        title?: string;
        authorName?: string;
        salePrice?: number;
        listPrice?: number;
        primaryImageUrl?: string;
        stockQuantity?: number;
        inStock?: boolean;
      }
    ) => {
      if (canUseCustomerCart) {
        return await cartApi.addItem({ bookId: payload.bookId, quantity: payload.quantity });
      }
      if (isAuthenticated && user && user.role !== 'CUSTOMER') {
        throw new Error('Tài khoản quản trị không sử dụng giỏ hàng khách hàng');
      }
      addGuestItem({
        bookId: payload.bookId,
        slug: payload.slug,
        quantity: payload.quantity,
        title: payload.title || 'Sách',
        authorName: payload.authorName || '',
        salePrice: payload.salePrice || 0,
        listPrice: payload.listPrice || 0,
        primaryImageUrl: payload.primaryImageUrl || '',
        stockQuantity: payload.stockQuantity || 99,
        inStock: payload.inStock !== false,
      });
      return null;
    },
    onSuccess: (updatedCart) => {
      if (updatedCart) {
        queryClient.setQueryData(['cart', true, null], updatedCart);
      } else {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
      toast.success('Đã thêm sách vào giỏ hàng');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể thêm vào giỏ hàng. Vui lòng kiểm tra lại');
    },
  });
};

export const useUpdateCartItemMutation = () => {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const updateGuestQuantity = useCartStore((state) => state.updateGuestQuantity);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useMutation({
    mutationFn: async ({
      bookId,
      payload,
    }: {
      bookId: number;
      payload: UpdateCartItemRequest;
    }) => {
      if (canUseCustomerCart) {
        return await cartApi.updateItem(bookId, payload);
      }
      updateGuestQuantity(bookId, payload.quantity);
      return null;
    },
    onSuccess: (updatedCart) => {
      if (updatedCart) {
        queryClient.setQueryData(['cart', true, null], updatedCart);
      } else {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể cập nhật số lượng sản phẩm');
    },
  });
};

export const useRemoveCartItemMutation = () => {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const removeGuestItem = useCartStore((state) => state.removeGuestItem);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useMutation({
    mutationFn: async (bookId: number) => {
      if (canUseCustomerCart) {
        return await cartApi.removeItem(bookId);
      }
      removeGuestItem(bookId);
      return null;
    },
    onSuccess: (updatedCart) => {
      if (updatedCart) {
        queryClient.setQueryData(['cart', true, null], updatedCart);
      } else {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
      toast.info('Đã xóa sách khỏi giỏ hàng');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa sách khỏi giỏ hàng');
    },
  });
};

export const useRemoveCartItemsMutation = () => {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const removeGuestItems = useCartStore((state) => state.removeGuestItems);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useMutation({
    mutationFn: async (bookIds: number[]) => {
      if (bookIds.length === 0) return null;
      if (canUseCustomerCart) {
        return await cartApi.removeItems(bookIds);
      }
      removeGuestItems(bookIds);
      return null;
    },
    onSuccess: (updatedCart) => {
      if (updatedCart) {
        queryClient.setQueryData(['cart', true, null], updatedCart);
      } else {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
      toast.info('Đã xóa các sản phẩm đã chọn khỏi giỏ hàng');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa các sản phẩm đã chọn');
    },
  });
};

export const useClearCartMutation = () => {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const clearGuestCart = useCartStore((state) => state.clearGuestCart);
  const canUseCustomerCart =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useMutation({
    mutationFn: async () => {
      if (canUseCustomerCart) {
        return await cartApi.clearCart();
      }
      clearGuestCart();
      return null;
    },
    onSuccess: (updatedCart) => {
      if (updatedCart) {
        queryClient.setQueryData(['cart', true, null], updatedCart);
      } else {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
      toast.info('Đã làm trống giỏ hàng');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể làm trống giỏ hàng');
    },
  });
};

export const useWishlistQuery = (params: WishlistFilterParams = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const canUseCustomerWishlist =
    isAuthenticated && user?.role === 'CUSTOMER' && !user?.mustChangePassword;

  return useQuery({
    queryKey: ['wishlist', params],
    queryFn: () => cartApi.getWishlist(params),
    enabled: canUseCustomerWishlist,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useAddToWishlistMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookId: number) => cartApi.addToWishlist(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['books', 'detail'] });
      toast.success('Đã thêm vào danh sách yêu thích');
    },
    onError: (err: { code?: string; message?: string }) => {
      if (err?.code === 'WISHLIST_LIMIT_EXCEEDED') {
        toast.error('Danh sách yêu thích đã đạt giới hạn tối đa 200 cuốn sách');
      } else {
        toast.error(err?.message || 'Không thể lưu sách vào danh sách yêu thích');
      }
    },
  });
};

export const useRemoveFromWishlistMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookId: number) => cartApi.removeFromWishlist(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['books', 'detail'] });
      toast.info('Đã xóa khỏi danh sách yêu thích');
    },
    onError: (err: { message?: string }) => {
      toast.error(err?.message || 'Không thể xóa khỏi danh sách yêu thích');
    },
  });
};
