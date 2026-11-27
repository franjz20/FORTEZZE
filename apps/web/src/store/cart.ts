import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency, ListingType, Product } from '../lib/types';

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number | null;
  currency: Currency;
  listingType: ListingType;
  image?: string;
  stock: number;
  qty: number;
}

interface CartState {
  items: CartItem[];
  add: (product: Product, qty?: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  count: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id
                  ? { ...i, qty: Math.min(i.stock, i.qty + qty) }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price === null ? null : Number(product.price),
                currency: product.currency,
                listingType: product.listingType,
                image: product.images[0]?.url,
                stock: product.stock,
                qty: Math.min(product.stock, qty),
              },
            ],
          };
        }),
      remove: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      setQty: (productId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.productId === productId ? { ...i, qty: Math.max(0, Math.min(i.stock, qty)) } : i))
            .filter((i) => i.qty > 0),
        })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((acc, i) => acc + i.qty, 0),
    }),
    { name: 'fortezze-cart' },
  ),
);
