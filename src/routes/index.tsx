import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import collectionImage from "@/assets/collection-drawing-board.jpg";
import heroImage from "@/assets/hero-desk.jpg";
import storyImage from "@/assets/story-parcel.jpg";
import { ctaLight, ctaLightOutline, ctaOutline, ctaPrimary } from "@/components/site/cta";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { categories } from "@/lib/catalogue";
import { pageMeta } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Quality in Every Detail",
      "Discover thoughtfully selected essentials for learning, creating and working: stationery, drawing and technical equipment, school supplies and office essentials.",
    ),
  }),
  component: Index,
});

const reasons = [
  {
    title: "Carefully Selected Products",
    text: "Every item in our range is chosen deliberately, so you can shop a considered selection rather than an endless catalogue.",
  },
  {
    title: "Quality and Value",
    text: "We look for products that do their job well and are worth what you pay for them.",
  },
  {
    title: "Convenient Online Shopping",
    text: "Browse by category, search for what you need and order online from wherever you are.",
  },
  {
    title: "Customer-Focused Service",
    text: "Questions about a product or an order? Contact us and a real person will help.",
  },
];

function Index() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-muted">
        <img
          src={heroImage}
          alt="Notebooks, technical pens and drawing instruments arranged on a linen-covered desk"
          fetchPriority="high"
          width={1792}
          height={1008}
          className="absolute inset-0 -z-20 size-full object-cover object-right"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ivory via-ivory/85 to-ivory/10 max-md:bg-ivory/80 max-md:bg-none" />
        <div className="shell flex min-h-[34rem] items-center py-20 md:min-h-[42rem] md:py-28">
          <div className="max-w-xl">
            <p className="eyebrow text-sage">Montclair Supply</p>
            <h1 className="mt-6 text-5xl leading-[1.05] text-forest sm:text-6xl lg:text-7xl">
              Quality in Every Detail.
            </h1>
            <p className="mt-7 max-w-md text-base leading-relaxed text-charcoal/80 md:text-lg">
              Discover thoughtfully selected essentials for learning, creating and working. Quality
              products, convenient shopping and everyday value.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/shop" className={ctaPrimary}>
                Shop Now
              </Link>
              <button
                type="button"
                className={ctaOutline}
                onClick={() => document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" })}
              >
                Explore Collections
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section id="collections" className="shell scroll-mt-40 py-20 md:py-28">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-sage">Collections</p>
            <h2 className="mt-4 text-4xl text-forest md:text-5xl">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-forest hover:text-sage"
          >
            View all <ArrowRight className="size-4" strokeWidth={1.5} />
          </Link>
        </div>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((c, i) => (
            <li key={c.slug} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <Link to="/shop/$category" params={{ category: c.slug }} className="group block">
                <div
                  className={`overflow-hidden bg-muted ${i < 2 ? "aspect-[4/5] lg:aspect-[5/4]" : "aspect-[4/5]"}`}
                >
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    width={1152}
                    height={1440}
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-6 text-2xl text-forest">{c.name}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal/70">{c.blurb}</p>
                <span className="mt-5 inline-flex items-center gap-2 border-b border-forest pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-forest">
                  Shop {c.navLabel}
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured collection */}
      <section className="bg-forest text-ivory">
        <div className="shell grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
          <div className="aspect-[4/3] overflow-hidden">
            <img
              src={collectionImage}
              alt="Technical drawing board with a parallel ruler, set squares and drafting instruments"
              loading="lazy"
              width={1472}
              height={1104}
              className="size-full object-cover"
            />
          </div>
          <div>
            <p className="eyebrow text-beige">Featured Collection</p>
            <h2 className="mt-5 text-4xl leading-tight md:text-5xl">
              Drawing &amp; Technical Equipment
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ivory/80">
              Precision starts with the right tools. Explore technical drawing boards and the
              accessories that go with them — set squares, scale rulers, compasses and mechanical
              pencils — for students, designers and professionals.
            </p>
            <ul className="mt-8 grid max-w-lg grid-cols-2 gap-x-8 gap-y-3 border-t border-ivory/20 pt-8 text-sm text-ivory/85">
              <li>Technical drawing boards</li>
              <li>Set squares &amp; rulers</li>
              <li>Compasses &amp; instruments</li>
              <li>Pencils &amp; fine liners</li>
            </ul>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/shop/$category"
                params={{ category: "drawing-technical" }}
                className={ctaLight}
              >
                Shop the Collection
              </Link>
              <Link to="/contact" className={ctaLightOutline}>
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why shop with us */}
      <section className="shell py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-sage">Our Promise</p>
          <h2 className="mt-4 text-4xl text-forest md:text-5xl">Why Shop with Montclair Supply?</h2>
        </div>
        <ul className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r, i) => (
            <li key={r.title} className="bg-background p-8 lg:p-10">
              <p className="font-display text-3xl text-beige">0{i + 1}</p>
              <h3 className="mt-6 text-xl text-forest">{r.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{r.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Brand story */}
      <section className="bg-muted">
        <div className="shell grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[5fr_6fr] lg:gap-24">
          <div className="aspect-[4/5] overflow-hidden lg:order-2">
            <img
              src={storyImage}
              alt="A neatly wrapped parcel beside a cloth-bound notebook and pen"
              loading="lazy"
              width={1152}
              height={1440}
              className="size-full object-cover"
            />
          </div>
          <div>
            <p className="eyebrow text-sage">Our Story</p>
            <h2 className="mt-5 text-4xl leading-tight text-forest md:text-5xl">A Better Way to Shop.</h2>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-charcoal/80">
              At Montclair Supply, we believe that everyday essentials should combine quality,
              practicality and value. Our goal is to make shopping for the things you need simple,
              convenient and enjoyable. From educational essentials to everyday stationery and
              professional supplies, we're here to help you find the right products.
            </p>
            <p className="mt-8 font-display text-xl text-forest italic">Shop Smarter. Live Better.</p>
            <Link to="/about" className={`${ctaOutline} mt-10`}>
              About Us
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="shell py-20 md:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-sage">Newsletter</p>
          <h2 className="mt-4 text-4xl text-forest md:text-5xl">Stay in the Know.</h2>
          <p className="mt-6 mb-9 text-base leading-relaxed text-charcoal/75">
            Be the first to discover new arrivals, exclusive offers and updates from Montclair
            Supply.
          </p>
          <NewsletterForm source="home" />
        </div>
      </section>
    </>
  );
}
