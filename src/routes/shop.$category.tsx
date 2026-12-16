import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { ProductGrid, ProductGridSkeleton } from "@/components/site/ProductCard";
import { findCategory } from "@/lib/catalogue";
import { filterProducts, useStorefrontProducts } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/shop/$category")({
  loader: ({ params }) => {
    const category = findCategory(params.category);
    if (!category) throw notFound();
    return category;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(loaderData.name, loaderData.blurb)
      : [{ title: "Collection not found | Montclair Supply" }, { name: "robots", content: "noindex" }],
  }),
  component: CategoryPage,
  notFoundComponent: () => (
    <div className="shell py-28 text-center">
      <h1 className="text-4xl text-forest">Collection not found</h1>
      <p className="mt-4 text-sm text-charcoal/75">We couldn't find that collection.</p>
      <Link to="/shop" className={`${ctaPrimary} mt-8`}>
        Shop All
      </Link>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="shell py-28 text-center">
      <h1 className="text-4xl text-forest">This page didn't load</h1>
      <p className="mt-4 text-sm text-charcoal/75">
        {error instanceof Error ? "Please try again in a moment." : "Something went wrong."}
      </p>
    </div>
  ),
});

function CategoryPage() {
  const category = Route.useLoaderData();
  const { data, isPending } = useStorefrontProducts();
  const products = filterProducts(data ?? [], { category: category.slug });
  return (
    <>
      <section className="border-b border-border bg-muted/60">
        <div className="shell grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="eyebrow text-sage">Collection</p>
            <h1 className="mt-5 text-4xl text-forest md:text-5xl">{category.name}</h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-charcoal/75">{category.blurb}</p>
          </div>
          <div className="aspect-[5/4] overflow-hidden">
            <img
              src={category.image}
              alt={category.name}
              fetchPriority="high"
              width={1152}
              height={1440}
              className="size-full object-cover"
            />
          </div>
        </div>
      </section>
      <div className="shell py-16 md:py-24">
        {isPending ? (
          <ProductGridSkeleton />
        ) : products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
        <div className="mx-auto max-w-xl border border-border bg-card p-10 text-center">
          <h2 className="text-2xl text-forest">This collection is being prepared</h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            Products will appear here soon. If you're looking for something specific, we're happy to
            help.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/contact" className={ctaPrimary}>
              Contact Us
            </Link>
            <Link to="/shop" className={ctaOutline}>
              Shop All
            </Link>
          </div>
        </div>
        )}
      </div>
    </>
  );
}
