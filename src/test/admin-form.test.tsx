import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => ({ insert: null as null | Record<string, unknown>, update: null as null | Record<string, unknown> }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: async (v: Record<string, unknown>) => ((saved.insert = v), { error: null }),
      update: (v: Record<string, unknown>) => ((saved.update = v), { eq: async () => ({ error: null }) }),
    }),
    storage: { from: () => ({ remove: async () => ({}) }) },
  },
}));

import { ProductForm } from "@/components/admin/ProductForm";
import type { Product } from "@/lib/products";

afterEach(() => {
  cleanup();
  saved.insert = saved.update = null;
});

const renderForm = (product: Product | null = null, onDone = () => {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProductForm product={product} onDone={onDone} />
    </QueryClientProvider>,
  );
const type = (label: RegExp | string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("admin product form: sizes", () => {
  it("offers Small / Medium / Large with a price each, hides the single price, and saves the lowest as the base price", async () => {
    renderForm();
    type("Product name", "Lever Arch Binder");
    expect(screen.getByLabelText(/^Price \(R\)/)).toBeInTheDocument(); // normal single price until sizes are ticked
    fireEvent.click(screen.getByLabelText(/different sizes/));
    expect(screen.queryByPlaceholderText("e.g. 149.99")).toBeNull(); // single price + old price hidden
    expect(screen.getAllByLabelText("Size").map((i) => (i as HTMLInputElement).value)).toEqual(["Small", "Medium", "Large"]);

    const prices = screen.getAllByPlaceholderText("e.g. 89.99");
    fireEvent.change(prices[0]!, { target: { value: "45" } });
    fireEvent.change(prices[1]!, { target: { value: "60,50" } }); // comma decimal is accepted
    fireEvent.change(prices[2]!, { target: { value: "85" } });
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));

    await waitFor(() => expect(saved.insert).not.toBeNull());
    expect(saved.insert).toMatchObject({
      title: "Lever Arch Binder",
      price: 45,
      compare_at_price: null,
      sizes: [{ name: "Small", price: 45 }, { name: "Medium", price: 60.5 }, { name: "Large", price: 85 }],
      colors: [],
    });
  });

  it("lets her remove a size and add her own", async () => {
    renderForm();
    type("Product name", "Folder");
    fireEvent.click(screen.getByLabelText(/different sizes/));
    fireEvent.click(screen.getByRole("button", { name: "Remove Medium" }));
    type("New size name", "XL");
    fireEvent.click(screen.getByRole("button", { name: "Add size" }));
    const prices = screen.getAllByPlaceholderText("e.g. 89.99");
    expect(prices).toHaveLength(3); // Small, Large, XL
    prices.forEach((p, i) => fireEvent.change(p, { target: { value: String(10 + i) } }));
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));
    await waitFor(() => expect(saved.insert).not.toBeNull());
    expect((saved.insert!.sizes as Array<{ name: string }>).map((s) => s.name)).toEqual(["Small", "Large", "XL"]);
  });

  it("stops with a clear message when a size has no price or the list is empty", async () => {
    renderForm();
    type("Product name", "Binder");
    fireEvent.click(screen.getByLabelText(/different sizes/));
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Please enter a price for Small.");
    expect(saved.insert).toBeNull();
    for (const n of ["Small", "Medium", "Large"]) fireEvent.click(screen.getByRole("button", { name: `Remove ${n}` }));
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Add at least one size");
  });

  it("unticking sizes goes back to a single price and saves no sizes", async () => {
    const existing: Product = {
      id: "5", slug: "b", title: "Binder", description: "", price: 45, compareAtPrice: null, category: "stationery",
      labels: [], inStock: true, visible: true, images: [], colors: [], createdAt: "",
      sizes: [{ name: "Small", price: 45 }, { name: "Large", price: 85 }],
    };
    renderForm(existing);
    expect(screen.getAllByLabelText("Size")).toHaveLength(2); // opens with her saved sizes
    fireEvent.click(screen.getByLabelText(/different sizes/));
    type(/^Price \(R\)/, "50");
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(saved.update).not.toBeNull());
    expect(saved.update).toMatchObject({ price: 50, sizes: [] });
  });
});
