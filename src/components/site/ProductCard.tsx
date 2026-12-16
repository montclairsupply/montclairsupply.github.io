import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { formatZar } from "@/lib/money";
import { labelsFor, type ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

const action =
  "mt-5 inline-flex w-full items-center justify-center border border-primary px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed";

export function ProductLabels({ product }: { product: ShopifyProduct }) {
  const labels = labelsFor(product);
  if (labels.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <li
          key={label}
          className="bg-forest px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-ivory"
        >
          {label}
        </li>
      ))}
    </ul>
  );
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);
  const { node } = product;
  const image = node.images.edges[0]?.node;
  const variants = node.variants.edges.map((e) => e.node);
  const single = variants.length === 1 ? variants[0] : undefined;
  const min = node.priceRange.minVariantPrice.amount;
  const hasRange = min !== node.priceRange.maxVariantPrice.amount;
  const options = node.options.filter((o) => o.name !== "Title");

  async function handleAdd() {
    if (!single) return;
    const added = await addItem({
      product,
      variantId: single.id,
      variantTitle: single.title,
      price: single.price,
      quantity: 1,
      selectedOptions: single.selectedOptions,
    });
    if (added) toast.success("Added to your basket", { description: node.title });
    else toast.error("We couldn't add this to your basket. Please try again.");
  }

  return (
    <article className="group flex h-full flex-col">
      <Link to="/product/$handle" params={{ handle: node.handle }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {image ? (
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : null}
          <div className="absolute top-3 left-3">
            <ProductLabels product={product} />
          </div>
        </div>
        <h3 className="mt-5 font-sans text-[0.95rem] font-medium text-charcoal">{node.title}</h3>
        {node.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-charcoal/65">{node.description}</p>
        ) : null}
        {options.length > 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            {options.map((o) => `${o.values.length} ${o.name.toLowerCase()} options`).join(" · ")}
          </p>
        ) : null}
        <p className="mt-3 font-display text-lg text-forest">
          {hasRange ? "From " : ""}
          {formatZar(min)}
        </p>
      </Link>
      <div className="mt-auto">
        {!node.availableForSale ? (
          <button type="button" disabled className={action}>
            Sold Out
          </button>
        ) : single ? (
          <button type="button" onClick={() => void handleAdd()} disabled={isLoading} className={action}>
            {isLoading ? <Loader2 className="size-4 animate-spin" /> : "Add to Cart"}
          </button>
        ) : (
          <Link to="/product/$handle" params={{ handle: node.handle }} className={action}>
            Choose Options
          </Link>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return (
      <div className="border border-border bg-card px-8 py-16 text-center">
        <p className="font-display text-2xl text-forest">No products found</p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-charcoal/70">
          Products will appear here as soon as they are added to the store.
        </p>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-8 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.node.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
