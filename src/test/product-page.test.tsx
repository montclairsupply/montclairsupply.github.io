import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRouteWithContext, createRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const rows = vi.hoisted(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "http://localhost:54321");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "test-key");
  const base = { description: "Sturdy binder.", compare_at_price: null, labels: [], in_stock: true, visible: true, images: [], colors: [], sizes: [], created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" };
  return [
    { ...base, id: "5", slug: "binder-i9j0", title: "Lever Arch Binder", category: "stationery", price: 45, colors: [{ name: "Navy", hex: "#1e3a5f" }], sizes: [{ name: "Small", price: 45 }, { name: "Medium", price: 60 }, { name: "Large", price: 85 }] },
  ];
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }) }) },
}));

import { Route as ProductRoute } from "@/routes/product.$handle";
import { useCartStore } from "@/stores/cartStore";

afterEach(() => cleanup());
beforeEach(() => useCartStore.setState({ items: [] }));

describe("product page with sizes", () => {
  it("shows From-price, then updates the price per size, and needs a size before adding", async () => {
    const queryClient = new QueryClient();
    // The real product page (its loader and component), inside a plain shell. The full site layout waits
    // on stylesheets that jsdom never loads, so it can't be rendered in a test.
    const root = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
    const page = createRoute({
      getParentRoute: () => root,
      path: "/product/$handle",
      loader: ProductRoute.options.loader,
      component: ProductRoute.options.component,
    });
    const router = createRouter({
      routeTree: root.addChildren([page]),
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/product/binder-i9j0"] }),
    });
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    const heading = await screen.findByRole("heading", { level: 1, name: "Lever Arch Binder" });
    const info = heading.parentElement!;
    expect(within(info).getByText("From R 45.00")).toBeInTheDocument();

    // adding without choosing shows what is missing, and adds nothing
    fireEvent.click(within(info).getByRole("button", { name: "Add to Cart" }));
    expect(await within(info).findByText("Please choose a size.")).toBeInTheDocument();
    expect(within(info).getByText("Please choose a colour.")).toBeInTheDocument();
    expect(useCartStore.getState().items).toHaveLength(0);

    // choosing a size updates the price shown
    fireEvent.click(within(info).getByRole("button", { name: "Large" }));
    expect(within(info).getByText("R 85.00")).toBeInTheDocument();
    fireEvent.click(within(info).getByRole("button", { name: "Medium" }));
    expect(within(info).getByText("R 60.00")).toBeInTheDocument();

    // size + colour then adds a line at that size's price
    fireEvent.click(within(info).getByRole("button", { name: "Navy" }));
    fireEvent.click(within(info).getByRole("button", { name: "Add to Cart" }));
    await waitFor(() => expect(useCartStore.getState().items).toHaveLength(1));
    expect(useCartStore.getState().items[0]).toMatchObject({ size: "Medium", color: "Navy", price: 60 });
  });
});
