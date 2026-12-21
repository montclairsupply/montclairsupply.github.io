import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { formatZar } from "@/lib/money";
import { labelsFor, sizePricesDiffer, type Product } from "@/lib/products";
import { useCartStore } from "@/stores/cartStore";

const action =
  "mt-5 inline-flex w-full items-center justify-center border border-primary px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed";

export function ProductLabels({ product }: { product: Product }) {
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

export function Price({
  product,
  size = null,
  className = "",
}: {
  product: Product;
  size?: string | null;
  className?: string;
}) {
  // Products with sizes: the chosen size's price, or "From R…" until one is chosen.
  if (product.sizes.length > 0) {
    const chosen = size ? product.sizes.find((s) => s.name === size) : undefined;
    const lowest = Math.min(...product.sizes.map((s) => s.price));
    return (
      <p className={className}>
        {chosen ? formatZar(chosen.price) : `${sizePricesDiffer(product) ? "From " : ""}${formatZar(lowest)}`}
      </p>
    );
  }
  const onSale = product.compareAtPrice !== null && product.compareAtPrice > product.price;
  return (
    <p className={className}>
      {formatZar(product.price)}
      {onSale ? (
        <span className="ml-2 text-sm text-charcoal/50 line-through">{formatZar(product.compareAtPrice!)}</span>
      ) : null}
    </p>
  );
}

export function Swatches({ product, className = "" }: { product: Product; className?: string }) {
  if (product.colors.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Available colours">
      {product.colors.map((c) => (
        <li
          key={c.name}
          title={c.name}
          className="size-3.5 border border-charcoal/25"
          style={{ backgroundColor: c.hex }}
        />
      ))}
    </ul>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const image = product.images[0];

  function handleAdd() {
    addItem(product, 1);
    toast.success("Added to your basket", { description: product.title });
  }

  return (
    <article className="group flex h-full flex-col">
      <Link to="/product/$handle" params={{ handle: product.slug }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {image ? (
            <img
              src={image}
              alt={product.title}
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : null}
          <div className="absolute top-3 left-3">
            <ProductLabels product={product} />
          </div>
        </div>
        <h3 className="mt-5 font-sans text-[0.95rem] font-medium text-charcoal">{product.title}</h3>
        {product.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-charcoal/65">{product.description}</p>
        ) : null}
        <Price product={product} className="mt-3 font-display text-lg text-forest" />
        <Swatches product={product} className="mt-3" />
      </Link>
      <div className="mt-auto">
        {!product.inStock ? (
          <button type="button" disabled className={action}>
            Sold Out
          </button>
        ) : product.colors.length > 0 || product.sizes.length > 0 ? (
          // A colour and/or size has to be picked first, which happens on the product page.
          <Link to="/product/$handle" params={{ handle: product.slug }} className={action}>
            {product.sizes.length > 0 && product.colors.length > 0
              ? "Choose Options"
              : product.sizes.length > 0
                ? "Choose Size"
                : "Choose Colour"}
          </Link>
        ) : (
          <button type="button" onClick={handleAdd} className={action}>
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="border border-border bg-card px-8 py-16 text-center">
        <p className="font-display text-2xl text-forest">No products found</p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-charcoal/70">
          Try a different search, or browse one of our collections.
        </p>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-8 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-8 lg:grid-cols-4" aria-busy="true">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] animate-pulse bg-muted" />
          <div className="mt-5 h-4 w-3/4 animate-pulse bg-muted" />
          <div className="mt-3 h-4 w-1/3 animate-pulse bg-muted" />
        </li>
      ))}
    </ul>
  );
}
