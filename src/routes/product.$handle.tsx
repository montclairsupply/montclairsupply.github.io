import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { Price, ProductLabels } from "@/components/site/ProductCard";
import { findCategory } from "@/lib/catalogue";
import { productsQuery, type Product } from "@/lib/products";
import { pageMeta } from "@/lib/seo";
import { useCartStore } from "@/stores/cartStore";

const qtyButton =
  "inline-flex size-10 items-center justify-center border border-border text-forest hover:bg-muted cursor-pointer";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ params, context }) => {
    const products = await context.queryClient.ensureQueryData(productsQuery());
    const product = products.find((p) => p.slug === params.handle && p.visible);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(loaderData.title, loaderData.description.slice(0, 160) || `${loaderData.title} from Montclair Supply.`)
      : [{ title: "Product not found | Montclair Supply" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="shell py-28 text-center">
      <h1 className="text-4xl text-forest">Product not found</h1>
      <p className="mt-4 text-sm text-charcoal/75">This product may have been removed or renamed.</p>
      <Link to="/shop" className={`${ctaPrimary} mt-8`}>
        Shop All
      </Link>
    </div>
  ),
});

function ProductPage() {
  const initial: Product = Route.useLoaderData();
  const { data } = useQuery(productsQuery());
  // Follows live changes (price, photos, stock) while the page is open.
  const product = data?.find((p) => p.id === initial.id && p.visible) ?? initial;
  const category = findCategory(product.category);
  const addItem = useCartStore((state) => state.addItem);
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [triedToAdd, setTriedToAdd] = useState(false);
  // If the owner removes the chosen colour while this page is open, the choice is cleared.
  const activeColor = product.colors.some((c) => c.name === color) ? color : null;
  const activeSize = product.sizes.some((s) => s.name === size) ? size : null;
  const image = product.images[Math.min(selected, product.images.length - 1)];

  function handleAdd() {
    if ((product.colors.length > 0 && !activeColor) || (product.sizes.length > 0 && !activeSize)) {
      setTriedToAdd(true);
      return;
    }
    addItem(product, quantity, { color: activeColor, size: activeSize });
    const chosen = [activeColor, activeSize].filter(Boolean).join(", ");
    toast.success("Added to your basket", {
      description: chosen ? `${product.title} (${chosen})` : product.title,
    });
  }

  return (
    <div className="shell py-12 md:py-20">
      <nav aria-label="Breadcrumb" className="mb-8 text-xs text-charcoal/65">
        <Link to="/shop" className="hover:text-forest">
          Shop
        </Link>
        {category ? (
          <>
            {" / "}
            <Link to="/shop/$category" params={{ category: category.slug }} className="hover:text-forest">
              {category.name}
            </Link>
          </>
        ) : null}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            {image ? <img src={image} alt={product.title} className="size-full object-cover" /> : null}
            <div className="absolute top-3 left-3">
              <ProductLabels product={product} />
            </div>
          </div>
          {product.images.length > 1 ? (
            <ul className="mt-4 grid grid-cols-5 gap-3">
              {product.images.map((url, i) => (
                <li key={url}>
                  <button
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === selected}
                    className={`block aspect-square w-full cursor-pointer overflow-hidden bg-muted border ${
                      i === selected ? "border-forest" : "border-transparent"
                    }`}
                  >
                    <img src={url} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="lg:pt-6">
          {category ? <p className="eyebrow text-sage">{category.navLabel}</p> : null}
          <h1 className="mt-4 text-4xl leading-tight text-forest md:text-5xl">{product.title}</h1>
          <Price product={product} size={activeSize} className="mt-5 font-display text-3xl text-forest" />
          {product.description ? (
            <p className="mt-8 max-w-lg whitespace-pre-line text-base leading-relaxed text-charcoal/80">
              {product.description}
            </p>
          ) : null}

          {product.colors.length > 0 ? (
            <fieldset className="mt-8">
              <legend className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-forest">
                Colour
                {activeColor ? (
                  <span className="ml-2 font-normal normal-case tracking-normal text-charcoal/75">{activeColor}</span>
                ) : null}
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.colors.map((c) => {
                  const selected = activeColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      aria-label={c.name}
                      aria-pressed={selected}
                      onClick={() => setColor(c.name)}
                      className={`size-9 cursor-pointer border ${
                        selected ? "border-transparent ring-2 ring-forest ring-offset-2 ring-offset-background" : "border-charcoal/25"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
              {triedToAdd && !activeColor ? (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  Please choose a colour.
                </p>
              ) : null}
            </fieldset>
          ) : null}

          {product.sizes.length > 0 ? (
            <fieldset className="mt-8">
              <legend className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-forest">
                Size
                {activeSize ? (
                  <span className="ml-2 font-normal normal-case tracking-normal text-charcoal/75">{activeSize}</span>
                ) : null}
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.sizes.map((s) => {
                  const selected = activeSize === s.name;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSize(s.name)}
                      className={`min-w-20 cursor-pointer border px-5 py-2.5 text-sm transition-colors ${
                        selected
                          ? "border-forest bg-forest text-ivory"
                          : "border-border bg-card text-forest hover:border-forest"
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
              {triedToAdd && !activeSize ? (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  Please choose a size.
                </p>
              ) : null}
            </fieldset>
          ) : null}

          <div className="mt-10">
            {product.inStock ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center">
                  <button
                    type="button"
                    className={qtyButton}
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-12 text-center text-sm" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className={qtyButton}
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <button type="button" onClick={handleAdd} className={ctaPrimary}>
                  Add to Cart
                </button>
              </div>
            ) : (
              <div>
                <button type="button" disabled className={ctaPrimary}>
                  Sold Out
                </button>
                <p className="mt-4 text-sm text-charcoal/70">
                  Want to know when it's back?{" "}
                  <Link to="/contact" className="border-b border-forest text-forest">
                    Get in touch
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>

          <div className="mt-12 border-t border-border pt-8">
            <Link to="/shop" className={ctaOutline}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
