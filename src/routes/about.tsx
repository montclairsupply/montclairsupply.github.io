import { createFileRoute, Link } from "@tanstack/react-router";

import storyImage from "@/assets/story-parcel.jpg";
import { ctaPrimary } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "About Us",
      "Montclair Supply is a South African online retailer of carefully selected stationery, educational supplies, drawing equipment and office essentials.",
    ),
  }),
  component: About,
});

function About() {
  return (
    <>
      <PageIntro
        eyebrow="About Us"
        title="A Better Way to Shop."
        intro="Montclair Supply is a South African online retailer offering carefully selected essentials for learning, creating and working."
      />
      <div className="shell grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-24">
        <div className="aspect-[4/5] overflow-hidden">
          <img
            src={storyImage}
            alt="A neatly wrapped parcel beside a cloth-bound notebook and pen"
            width={1152}
            height={1440}
            className="size-full object-cover"
          />
        </div>
        <div className="space-y-6 text-base leading-relaxed text-charcoal/80">
          <h2 className="text-3xl text-forest md:text-4xl">Quality in Every Detail.</h2>
          <p>
            At Montclair Supply, we believe that everyday essentials should combine quality,
            practicality and value. Our goal is to make shopping for the things you need simple,
            convenient and enjoyable.
          </p>
          <p>
            From educational essentials to everyday stationery and professional supplies, we're here
            to help you find the right products.
          </p>
          <p>
            Our range covers stationery and writing, drawing and technical equipment, school and
            education, office essentials, and study and organisation — brought together in one
            considered collection.
          </p>
          <p className="font-display text-xl text-forest italic">Shop Smarter. Live Better.</p>
          <Link to="/shop" className={`${ctaPrimary} mt-2`}>
            Shop the Range
          </Link>
        </div>
      </div>
    </>
  );
}
