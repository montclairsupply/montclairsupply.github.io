import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { fetchProducts, type Product } from "@/lib/products";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isSyncing: boolean;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  // Re-checks the basket against the live catalogue: new prices apply, removed or sold-out items drop out.
  syncCart: () => Promise<boolean>;
}

const MAX_QTY = 99;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isSyncing: false,

      addItem: (product, quantity = 1) => {
        const { items } = get();
        const existing = items.find((i) => i.productId === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.productId === product.id ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i,
            ),
          });
          return;
        }
        set({
          items: [
            ...items,
            {
              productId: product.id,
              slug: product.slug,
              title: product.title,
              price: product.price,
              image: product.images[0] ?? null,
              quantity: Math.min(MAX_QTY, quantity),
            },
          ],
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) return get().removeItem(productId);
        set({
          items: get().items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i,
          ),
        });
      },

      removeItem: (productId) => set({ items: get().items.filter((i) => i.productId !== productId) }),

      clearCart: () => set({ items: [] }),

      syncCart: async () => {
        const { items, isSyncing } = get();
        if (items.length === 0 || isSyncing) return false;
        set({ isSyncing: true });
        try {
          const live = new Map((await fetchProducts()).map((p) => [p.id, p]));
          let changed = false;
          const next: CartItem[] = [];
          for (const item of get().items) {
            const p = live.get(item.productId);
            if (!p || !p.visible || !p.inStock) {
              changed = true;
              continue;
            }
            const image = p.images[0] ?? null;
            if (p.price !== item.price || p.title !== item.title || image !== item.image) changed = true;
            next.push({ ...item, slug: p.slug, title: p.title, price: p.price, image });
          }
          if (changed) set({ items: next });
          return changed;
        } catch (error) {
          console.error("Failed to refresh basket:", error); // offline: keep the basket as it is
          return false;
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: "montclair-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
