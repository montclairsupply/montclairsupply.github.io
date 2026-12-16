import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rows = vi.hoisted(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "http://localhost:54321");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "test-key");
  const base = {
    description: "",
    compare_at_price: null,
    labels: [] as string[],
    in_stock: true,
    visible: true,
    images: [] as string[],
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  const current: Array<Record<string, unknown>> = [
      { ...base, id: "1", slug: "pen-a1b2", title: "Gel Pen Set", category: "stationery", price: 120, labels: ["best-seller"], images: ["https://x/pen.jpg"] },
      { ...base, id: "2", slug: "ruler-c3d4", title: "Steel Ruler", category: "drawing-technical", price: "85.50", compare_at_price: 99, in_stock: false },
      { ...base, id: "3", slug: "secret-e5f6", title: "Hidden Thing", category: "stationery", price: 10, visible: false },
  ];
  return { current };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ order: () => Promise.resolve({ data: rows.current, error: null }) }),
    }),
  },
}));

import { filterProducts, fetchProducts, labelsFor, slugify } from "@/lib/products";
import { orderHref } from "@/lib/checkout";
import { ProductGrid } from "@/components/site/ProductCard";
import { useCartStore } from "@/stores/cartStore";

describe("products", () => {
  it("maps database rows, including numeric prices that arrive as strings", async () => {
    const products = await fetchProducts();
    expect(products).toHaveLength(3);
    expect(products[1]).toMatchObject({ price: 85.5, compareAtPrice: 99, inStock: false });
    expect(labelsFor(products[0]!)).toEqual(["Best Seller"]);
  });

  it("filters by category and search text", async () => {
    const all = await fetchProducts();
    expect(filterProducts(all, { category: "drawing-technical" }).map((p) => p.title)).toEqual(["Steel Ruler"]);
    expect(filterProducts(all, { q: "  GEL " }).map((p) => p.title)).toEqual(["Gel Pen Set"]);
  });

  it("makes url-safe slugs", () => {
    expect(slugify("Café Notebook — A4 (80gsm)!")).toMatch(/^cafe-notebook-a4-80gsm-[a-z0-9]{1,4}$/);
    expect(slugify("!!!")).toMatch(/^product-/);
  });
});

describe("basket", () => {
  beforeEach(() => useCartStore.setState({ items: [], isSyncing: false }));

  it("adds, merges, changes and removes lines", async () => {
    const [pen, ruler] = await fetchProducts();
    const cart = useCartStore.getState();
    cart.addItem(pen!);
    cart.addItem(pen!, 2);
    cart.addItem(ruler!);
    expect(useCartStore.getState().items.map((i) => [i.title, i.quantity])).toEqual([
      ["Gel Pen Set", 3],
      ["Steel Ruler", 1],
    ]);
    useCartStore.getState().updateQuantity("1", 0);
    expect(useCartStore.getState().items).toHaveLength(1);
  });

  it("follows live price changes and drops items that are sold out or hidden", async () => {
    const [pen, ruler, hidden] = await fetchProducts();
    const cart = useCartStore.getState();
    cart.addItem(pen!);
    cart.addItem(ruler!); // sold out now
    cart.addItem(hidden!); // hidden now
    rows.current[0] = { ...rows.current[0], price: 150 };
    const changed = await useCartStore.getState().syncCart();
    expect(changed).toBe(true);
    expect(useCartStore.getState().items.map((i) => [i.title, i.price])).toEqual([["Gel Pen Set", 150]]);
    rows.current[0] = { ...rows.current[0], price: 120 };
  });

  it("writes the order for WhatsApp with the total", async () => {
    const [pen] = await fetchProducts();
    useCartStore.getState().addItem(pen!, 2);
    const href = orderHref(useCartStore.getState().items)!;
    expect(href.startsWith("https://wa.me/")).toBe(true);
    const text = decodeURIComponent(href.split("text=")[1]!);
    expect(text).toContain("2 × Gel Pen Set");
    expect(text).toContain("Total: R 240.00");
    expect(orderHref([])).toBeNull();
  });
});

describe("product cards", () => {
  it("shows price, sale price, and sold-out state", async () => {
    const products = (await fetchProducts()).slice(0, 2);
    const root = createRootRoute({ component: Outlet });
    const index = createRoute({ getParentRoute: () => root, path: "/", component: () => <ProductGrid products={products} /> });
    const product = createRoute({ getParentRoute: () => root, path: "/product/$handle", component: () => null });
    const router = createRouter({
      routeTree: root.addChildren([index, product]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(screen.getByText("Gel Pen Set")).toBeInTheDocument());
    expect(screen.getByText("R 120.00")).toBeInTheDocument();
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
    expect(screen.getByText("R 85.50")).toBeInTheDocument();
    expect(screen.getByText("R 99.00")).toBeInTheDocument(); // crossed-out old price
    expect(screen.getByRole("button", { name: "Sold Out" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Add to Cart" })).toBeEnabled();
  });
});
