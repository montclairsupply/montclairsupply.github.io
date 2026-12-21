import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { fetchProducts, priceFor, type Product } from "@/lib/products";

export interface CartItem {
  lineId: string; // product + colour + size: a Navy notebook and a Red one, or a Small and a Large binder, are separate lines
  productId: string;
  slug: string;
  title: string;
  price: number; // the price of the chosen size, when the product has sizes
  image: string | null;
  color: string | null;
  size: string | null;
  quantity: number;
}

export interface CartOptions {
  color?: string | null;
  size?: string | null;
}

interface CartStore {
  items: CartItem[];
  isSyncing: boolean;
  addItem: (product: Product, quantity?: number, options?: CartOptions) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  // Re-checks the basket against the live catalogue: new prices apply, removed or sold-out items drop out.
  syncCart: () => Promise<boolean>;
}

const MAX_QTY = 99;
const lineIdFor = (productId: string, color: string | null, size: string | null) =>
  `${productId}${color ? `::c:${color}` : ""}${size ? `::s:${size}` : ""}`;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isSyncing: false,

      addItem: (product, quantity = 1, options = {}) => {
        const color = options.color ?? null;
        const size = options.size ?? null;
        const { items } = get();
        const lineId = lineIdFor(product.id, color, size);
        const existing = items.find((i) => i.lineId === lineId);
        if (existing) {
          set({
            items: items.map((i) =>
              i.lineId === lineId ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i,
            ),
          });
          return;
        }
        set({
          items: [
            ...items,
            {
              lineId,
              productId: product.id,
              slug: product.slug,
              title: product.title,
              price: priceFor(product, size),
              image: product.images[0] ?? null,
              color,
              size,
              quantity: Math.min(MAX_QTY, quantity),
            },
          ],
        });
      },

      updateQuantity: (lineId, quantity) => {
        if (quantity <= 0) return get().removeItem(lineId);
        set({
          items: get().items.map((i) =>
            i.lineId === lineId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i,
          ),
        });
      },

      removeItem: (lineId) => set({ items: get().items.filter((i) => i.lineId !== lineId) }),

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
            // Gone, hidden, sold out, or the colour or size was taken off the product: drop the line.
            const colourOk = item.color ? p?.colors.some((c) => c.name === item.color) : p?.colors.length === 0;
            const sizeOk = item.size ? p?.sizes.some((s) => s.name === item.size) : p?.sizes.length === 0;
            if (!p || !p.visible || !p.inStock || !colourOk || !sizeOk) {
              changed = true;
              continue;
            }
            const image = p.images[0] ?? null;
            const price = priceFor(p, item.size);
            if (price !== item.price || p.title !== item.title || image !== item.image) changed = true;
            next.push({ ...item, slug: p.slug, title: p.title, price, image });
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
      version: 3,
      migrate: (state) => {
        const old = state as { items?: Array<Partial<CartItem> & { productId: string }> };
        return {
          items: (old.items ?? []).map((i) => {
            const color = i.color ?? null;
            const size = i.size ?? null;
            return { ...i, color, size, lineId: lineIdFor(i.productId, color, size) };
          }),
        } as Pick<CartStore, "items">;
      },
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
