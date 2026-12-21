import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
    colors: [] as unknown[],
    sizes: [] as unknown[],
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  const current: Array<Record<string, unknown>> = [
      { ...base, id: "1", slug: "pen-a1b2", title: "Gel Pen Set", category: "stationery", price: 120, labels: ["best-seller"], images: ["https://x/pen.jpg"] },
      { ...base, id: "2", slug: "ruler-c3d4", title: "Steel Ruler", category: "drawing-technical", price: "85.50", compare_at_price: 99, in_stock: false },
      { ...base, id: "3", slug: "secret-e5f6", title: "Hidden Thing", category: "stationery", price: 10, visible: false },
    { ...base, id: "4", slug: "notebook-g7h8", title: "A5 Notebook", category: "stationery", price: 65, colors: [{ name: "Navy", hex: "#1e3a5f" }, { name: "Red", hex: "#c0392b" }, { name: "bad", hex: "nope" }, 5] },
    { ...base, id: "5", slug: "binder-i9j0", title: "Lever Arch Binder", category: "stationery", price: 45, sizes: [{ name: "Small", price: 45 }, { name: "Medium", price: "60" }, { name: "Large", price: 85 }, { name: "", price: 1 }, { name: "Bad", price: -3 }, { name: "Worse", price: "abc" }] },
    { ...base, id: "6", slug: "folder-k1l2", title: "Plastic Folder", category: "stationery", price: 12, sizes: [{ name: "A4", price: 12 }, { name: "A5", price: 12 }] },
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

import { filterProducts, fetchProducts, labelsFor, priceFor, sizePricesDiffer, slugify } from "@/lib/products";
import { orderHref } from "@/lib/checkout";
import { ProductGrid } from "@/components/site/ProductCard";
import { useCartStore } from "@/stores/cartStore";

describe("products", () => {
  it("maps database rows, including numeric prices that arrive as strings", async () => {
    const products = await fetchProducts();
    expect(products).toHaveLength(6);
    expect(products[1]).toMatchObject({ price: 85.5, compareAtPrice: 99, inStock: false });
    expect(labelsFor(products[0]!)).toEqual(["Best Seller"]);
  });

  it("reads colour options and ignores malformed ones", async () => {
    const [pen, , , notebook] = await fetchProducts();
    expect(pen!.colors).toEqual([]);
    expect(notebook!.colors).toEqual([
      { name: "Navy", hex: "#1e3a5f" },
      { name: "Red", hex: "#c0392b" },
      { name: "bad", hex: "#cccccc" },
    ]);
  });

  it("reads size options with their own prices and ignores malformed ones", async () => {
    const binder = (await fetchProducts())[4]!;
    expect(binder.sizes).toEqual([
      { name: "Small", price: 45 },
      { name: "Medium", price: 60 },
      { name: "Large", price: 85 },
    ]);
    expect(priceFor(binder, "Large")).toBe(85);
    expect(priceFor(binder, null)).toBe(45);
    expect(sizePricesDiffer(binder)).toBe(true);
    expect(sizePricesDiffer((await fetchProducts())[5]!)).toBe(false);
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

  it("keeps each colour as its own basket line and names it in the order", async () => {
    const notebook = (await fetchProducts())[3]!;
    const cart = useCartStore.getState();
    cart.addItem(notebook, 1, { color: "Navy" });
    cart.addItem(notebook, 2, { color: "Red" });
    cart.addItem(notebook, 1, { color: "Navy" });
    expect(useCartStore.getState().items.map((i) => [i.color, i.quantity])).toEqual([
      ["Navy", 2],
      ["Red", 2],
    ]);
    const text = decodeURIComponent(orderHref(useCartStore.getState().items)!.split("text=")[1]!);
    expect(text).toContain("2 × A5 Notebook (Navy)");
    expect(text).toContain("2 × A5 Notebook (Red)");
    useCartStore.getState().removeItem("4::c:Red");
    expect(useCartStore.getState().items).toHaveLength(1);
  });

  it("drops a basket line when its colour is taken off the product", async () => {
    const notebook = (await fetchProducts())[3]!;
    useCartStore.getState().addItem(notebook, 1, { color: "Navy" });
    useCartStore.getState().addItem(notebook, 1, { color: "Red" });
    const original = rows.current[3];
    rows.current[3] = { ...original, colors: [{ name: "Navy", hex: "#1e3a5f" }] };
    await useCartStore.getState().syncCart();
    expect(useCartStore.getState().items.map((i) => i.color)).toEqual(["Navy"]);
    rows.current[3] = original;
  });

  it("prices each size separately, keeps sizes as separate lines, and names them in the order", async () => {
    const binder = (await fetchProducts())[4]!;
    const cart = useCartStore.getState();
    cart.addItem(binder, 1, { size: "Small" });
    cart.addItem(binder, 2, { size: "Large" });
    cart.addItem(binder, 1, { size: "Small" });
    const items = useCartStore.getState().items;
    expect(items.map((i) => [i.size, i.price, i.quantity])).toEqual([
      ["Small", 45, 2],
      ["Large", 85, 2],
    ]);
    const text = decodeURIComponent(orderHref(items)!.split("text=")[1]!);
    expect(text).toContain("2 × Lever Arch Binder (Small) — R 45.00 each = R 90.00");
    expect(text).toContain("2 × Lever Arch Binder (Large) — R 85.00 each = R 170.00");
    expect(text).toContain("Total: R 260.00");
  });

  it("combines colour and size in one line", async () => {
    const binder = (await fetchProducts())[4]!;
    useCartStore.getState().addItem({ ...binder, colors: [{ name: "Navy", hex: "#1e3a5f" }] }, 1, { color: "Navy", size: "Medium" });
    const [item] = useCartStore.getState().items;
    expect(item).toMatchObject({ color: "Navy", size: "Medium", price: 60 });
    expect(decodeURIComponent(orderHref([item!])!.split("text=")[1]!)).toContain("(Navy, Medium)");
  });

  it("follows live size prices and drops a line when its size is taken off the product", async () => {
    const binder = (await fetchProducts())[4]!;
    useCartStore.getState().addItem(binder, 1, { size: "Large" });
    useCartStore.getState().addItem(binder, 1, { size: "Medium" });
    const original = rows.current[4];
    rows.current[4] = { ...original, sizes: [{ name: "Medium", price: 70 }, { name: "Large", price: 95 }] };
    await useCartStore.getState().syncCart();
    expect(useCartStore.getState().items.map((i) => [i.size, i.price])).toEqual([["Large", 95], ["Medium", 70]]);
    rows.current[4] = { ...original, sizes: [{ name: "Large", price: 95 }] };
    await useCartStore.getState().syncCart();
    expect(useCartStore.getState().items.map((i) => i.size)).toEqual(["Large"]);
    rows.current[4] = original;
  });

  it("migrates an older saved basket", async () => {
    localStorage.setItem(
      "montclair-cart",
      JSON.stringify({ state: { items: [{ lineId: "4::Navy", productId: "4", slug: "s", title: "T", price: 5, image: null, color: "Navy", quantity: 1 }] }, version: 2 }),
    );
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items[0]).toMatchObject({ lineId: "4::c:Navy", size: null, color: "Navy" });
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
  afterEach(() => cleanup());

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

  it("shows 'From R…' and 'Choose Size' for products with different size prices, plain price when equal", async () => {
    const all = await fetchProducts();
    const root = createRootRoute({ component: Outlet });
    const index = createRoute({ getParentRoute: () => root, path: "/", component: () => <ProductGrid products={[all[4]!, all[5]!]} /> });
    const product = createRoute({ getParentRoute: () => root, path: "/product/$handle", component: () => null });
    const router = createRouter({ routeTree: root.addChildren([index, product]), history: createMemoryHistory({ initialEntries: ["/"] }) });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(screen.getByText("Lever Arch Binder")).toBeInTheDocument());
    expect(screen.getByText("From R 45.00")).toBeInTheDocument();
    expect(screen.getByText("R 12.00")).toBeInTheDocument(); // both sizes cost the same: no "From"
    expect(screen.getAllByRole("link", { name: "Choose Size" })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Add to Cart" })).toBeNull();
  });

  it("sends colour products to the product page instead of adding straight to the basket", async () => {
    const notebook = (await fetchProducts())[3]!;
    const root = createRootRoute({ component: Outlet });
    const index = createRoute({ getParentRoute: () => root, path: "/", component: () => <ProductGrid products={[notebook]} /> });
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
    await waitFor(() => expect(screen.getByText("A5 Notebook")).toBeInTheDocument());
    expect(screen.getByRole("link", { name: "Choose Colour" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add to Cart" })).toBeNull();
    expect(screen.getByTitle("Navy")).toBeInTheDocument();
  });
});
