import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import type { Tables } from "@/integrations/supabase/types";

export const backendConfigured = Boolean(
  import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
);

export interface ProductColor {
  name: string;
  hex: string;
}

// One-click colours in the admin form; any other colour can be added by name.
export const colourPresets: ProductColor[] = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#ffffff" },
  { name: "Grey", hex: "#9ca3af" },
  { name: "Navy", hex: "#1e3a5f" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Red", hex: "#c0392b" },
  { name: "Pink", hex: "#f4a5c0" },
  { name: "Purple", hex: "#8b5cf6" },
  { name: "Green", hex: "#2f855a" },
  { name: "Yellow", hex: "#f6c945" },
  { name: "Orange", hex: "#ed8936" },
  { name: "Brown", hex: "#8b5e3c" },
];

export function parseColors(value: unknown): ProductColor[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((c) => {
    if (c && typeof c === "object" && typeof (c as ProductColor).name === "string") {
      const { name, hex } = c as ProductColor;
      return name.trim() ? [{ name: name.trim(), hex: /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#cccccc" }] : [];
    }
    return [];
  });
}

export interface ProductSize {
  name: string;
  price: number;
}

// Pre-filled in the admin form when a product is ticked as "comes in different sizes".
export const sizePresets = ["Small", "Medium", "Large"];

export function parseSizes(value: unknown): ProductSize[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((s) => {
    if (s && typeof s === "object") {
      const { name, price } = s as { name?: unknown; price?: unknown };
      const n = typeof name === "string" ? name.trim() : "";
      const amount = Number(price);
      return n && Number.isFinite(amount) && amount >= 0 ? [{ name: n, price: amount }] : [];
    }
    return [];
  });
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  category: string;
  labels: string[];
  inStock: boolean;
  visible: boolean;
  images: string[];
  colors: ProductColor[]; // empty = the product has no colour choice
  sizes: ProductSize[]; // empty = no size choice; otherwise each size has its own price (price = the lowest)
  createdAt: string;
}

// The owner ticks these on a product in the admin page.
export const productLabels = [
  { tag: "best-seller", name: "Best Seller" },
  { tag: "new-arrival", name: "New Arrival" },
  { tag: "special-offer", name: "Special Offer" },
] as const;

export function priceFor(product: Product, size: string | null): number {
  return (size ? product.sizes.find((s) => s.name === size)?.price : undefined) ?? product.price;
}

// True when the sizes are not all the same price, so the shop should say "From R…".
export function sizePricesDiffer(product: Product): boolean {
  return new Set(product.sizes.map((s) => s.price)).size > 1;
}

export function labelsFor(product: Product): string[] {
  return productLabels.filter((l) => product.labels.includes(l.tag)).map((l) => l.name);
}

export function fromRow(row: Tables<"products">): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    compareAtPrice: row.compare_at_price === null ? null : Number(row.compare_at_price),
    category: row.category,
    labels: row.labels ?? [],
    inStock: row.in_stock,
    visible: row.visible,
    images: row.images ?? [],
    colors: parseColors(row.colors),
    sizes: parseSizes(row.sizes),
    createdAt: row.created_at,
  };
}

// Every product the signed-in person is allowed to see: visitors get visible products,
// the owner (signed in on /admin) also gets hidden ones.
export async function fetchProducts(): Promise<Product[]> {
  if (!backendConfigured) return [];
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products"],
    queryFn: fetchProducts,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    // Safety net in case the live connection is blocked: visitors still catch up within a minute.
    refetchInterval: 60_000,
  });

// The storefront only ever shows visible products, even to the owner.
export function useStorefrontProducts() {
  return useQuery({
    ...productsQuery(),
    select: (all) => all.filter((p) => p.visible),
  });
}

export function filterProducts(products: Product[], filters: { q?: string; category?: string }) {
  const q = filters.q?.trim().toLowerCase();
  return products.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (q && !`${p.title} ${p.description}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

// Mount once: when the owner saves a change, every open browser refreshes its product list.
export function useLiveProducts() {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!backendConfigured) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void import("@/integrations/supabase/client").then(({ supabase }) => {
      if (cancelled) return;
      const channel = supabase
        .channel("products-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
          void queryClient.invalidateQueries({ queryKey: ["products"] });
        })
        .subscribe();
      cleanup = () => void supabase.removeChannel(channel);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [queryClient]);
}

export function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "product"}-${suffix}`;
}
