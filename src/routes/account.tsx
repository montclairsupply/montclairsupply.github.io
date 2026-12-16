import { createFileRoute, Link } from "@tanstack/react-router";

import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      ...pageMeta("My Account", "Your Montclair Supply customer account."),
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <>
      <PageIntro eyebrow="My Account" title="Customer Accounts" />
      <div className="shell py-16 md:py-24">
        <div className="mx-auto max-w-xl border border-border bg-card p-10 text-center">
          <h2 className="text-2xl text-forest">Accounts are opening soon</h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            Customer accounts will be available as soon as our online checkout opens. Until then,
            contact us for help with anything you need.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/shop" className={ctaPrimary}>
              Shop All
            </Link>
            <Link to="/contact" className={ctaOutline}>
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
