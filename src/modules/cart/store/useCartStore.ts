import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartApiResponse, CartItemResponse } from '../types/cart.types';

export interface GuestCartItem {
  bookId: number;
  slug?: string;
  title: string;
  authorName: string;
  salePrice: number;
  listPrice: number;
  primaryImageUrl: string;
  quantity: number;
  stockQuantity: number;
  inStock: boolean;
}

interface CartState {
  guestItems: GuestCartItem[];
  deselectedBookIds: number[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addGuestItem: (item: GuestCartItem) => void;
  updateGuestQuantity: (bookId: number, quantity: number) => void;
  removeGuestItem: (bookId: number) => void;
  removeGuestItems: (bookIds: number[]) => void;
  clearGuestCart: () => void;
  toggleSelectBook: (bookId: number) => void;
  setAllSelected: (selected: boolean, allSelectableBookIds: number[]) => void;
  clearDeselected: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      guestItems: [],
      deselectedBookIds: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      addGuestItem: (newItem) => {
        const { guestItems, deselectedBookIds } = get();
        const existing = guestItems.find((i) => i.bookId === newItem.bookId);
        const nextDeselected = deselectedBookIds.filter((id) => id !== newItem.bookId);

        if (existing) {
          const updated = guestItems.map((i) =>
            i.bookId === newItem.bookId
              ? {
                  ...i,
                  quantity: Math.min(99, i.quantity + newItem.quantity),
                  slug: newItem.slug || i.slug,
                }
              : i
          );
          set({ guestItems: updated, deselectedBookIds: nextDeselected, isDrawerOpen: true });
        } else {
          set({
            guestItems: [...guestItems, newItem],
            deselectedBookIds: nextDeselected,
            isDrawerOpen: true,
          });
        }
      },

      updateGuestQuantity: (bookId, quantity) => {
        if (quantity < 1 || quantity > 99) return;
        const { guestItems } = get();
        set({
          guestItems: guestItems.map((i) =>
            i.bookId === bookId ? { ...i, quantity } : i
          ),
        });
      },

      removeGuestItem: (bookId) => {
        const { guestItems, deselectedBookIds } = get();
        set({
          guestItems: guestItems.filter((i) => i.bookId !== bookId),
          deselectedBookIds: deselectedBookIds.filter((id) => id !== bookId),
        });
      },

      removeGuestItems: (bookIds) => {
        const toRemove = new Set(bookIds);
        const { guestItems, deselectedBookIds } = get();
        set({
          guestItems: guestItems.filter((i) => !toRemove.has(i.bookId)),
          deselectedBookIds: deselectedBookIds.filter((id) => !toRemove.has(id)),
        });
      },

      clearGuestCart: () => set({ guestItems: [], deselectedBookIds: [] }),

      toggleSelectBook: (bookId) => {
        const { deselectedBookIds } = get();
        const isCurrentlyDeselected = deselectedBookIds.includes(bookId);
        set({
          deselectedBookIds: isCurrentlyDeselected
            ? deselectedBookIds.filter((id) => id !== bookId)
            : [...deselectedBookIds, bookId],
        });
      },

      setAllSelected: (selected, allSelectableBookIds) => {
        set({
          deselectedBookIds: selected ? [] : allSelectableBookIds,
        });
      },

      clearDeselected: () => set({ deselectedBookIds: [] }),
    }),
    {
      name: 'bookhub-guest-cart',
      partialize: (state) => ({
        guestItems: state.guestItems,
        deselectedBookIds: state.deselectedBookIds,
      }),
    }
  )
);

export const buildGuestCartApiResponse = (guestItems: GuestCartItem[]): CartApiResponse => {
  const items: CartItemResponse[] = guestItems.map((g) => ({
    bookId: g.bookId,
    title: g.title,
    slug: g.slug || String(g.bookId),
    thumbnailUrl: g.primaryImageUrl,
    authors: g.authorName ? [{ id: 0, name: g.authorName }] : [],
    originalPrice: g.listPrice,
    salePrice: g.salePrice,
    quantity: g.quantity,
    lineTotal: g.salePrice * g.quantity,
    availability: g.inStock ? 'AVAILABLE' : 'OUT_OF_STOCK',
    maxPurchasableQuantity: g.inStock ? Math.min(99, g.stockQuantity || 99) : 0,
  }));

  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const selectableSubtotal = items
    .filter((i) => i.availability === 'AVAILABLE')
    .reduce((sum, i) => sum + i.lineTotal, 0);

  return {
    cartId: null,
    items,
    summary: {
      itemCount: items.length,
      totalQuantity,
      subtotal,
      selectableSubtotal,
      hasUnavailableItems: items.some((i) => i.availability !== 'AVAILABLE'),
    },
  };
};
