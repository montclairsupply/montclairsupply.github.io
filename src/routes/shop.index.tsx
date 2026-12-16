import { createFileRoute, Link } from "@tanstack/react-router";

import { ctaOutline } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import { ProductGrid, ProductGridSkeleton } from "@/components/site/ProductCard";
import { categories } from "@/lib/catalogue";
import { filterProducts, useStorefrontProducts } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/shop/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q.trim() ? { q: q.trim().slice(0, 80) } : {};
  },
  head: () => ({
    meta: pageMeta(
      "Shop All",
      "Browse the full Montclair Supply range: stationery, drawing and technical equipment, school supplies, office essentials and study organisation.",
    ),
  }),
  component: ShopAll,
});

function ShopAll() {
  const { q } = Route.useSearch();
  const { data, isPending } = useStorefrontProducts();
  const all = data ?? [];
  const products = filterProducts(all, q ? { q } : {});
  return (
    <>
      <PageIntro
        eyebrow="Shop All"
        title={q ? `Results for “${q}”` : "The Montclair Supply Range"}
        intro="Thoughtfully selected essentials for learning, creating and working."
      />
      <div className="shell py-16 md:py-24">
        {isPending ? (
          <ProductGridSkeleton />
        ) : all.length === 0 ? (
          <div className="mx-auto max-w-xl border border-border bg-card p-10 text-center">
            <h2 className="text-2xl text-forest">Our products are being added</h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
              The catalogue is on its way. In the meantime, explore our collections or get in touch
              about a specific product.
            </p>
            <Link to="/contact" className={`${ctaOutline} mt-8`}>
              Contact Us
            </Link>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
        <ul className="mt-16 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link to="/shop/$category" params={{ category: c.slug }} className="group block">
                <div className="aspect-[4/5] overflow-hidden bg-muted">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    width={1152}
                    height={1440}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-4 text-lg text-forest">{c.name}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
