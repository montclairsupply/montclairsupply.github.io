import { Link } from "@tanstack/react-router";

import { categories } from "@/lib/catalogue";
import { site, whatsappHref } from "@/lib/site";

import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";

const heading = "eyebrow text-beige";
const link = "text-sm text-ivory/80 transition-colors hover:text-ivory";

export function Footer() {
  const whatsapp = whatsappHref();
  return (
    <footer className="bg-forest text-ivory">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:py-20">
        <div>
          <Logo tone="light" className="items-start text-lg" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/75">
            Thoughtfully selected essentials for learning, creating and working. {site.slogan}
          </p>
          {site.socials.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {site.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Shop">
          <h2 className={heading}>Shop</h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/shop" className={link}>
                Shop All
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to="/shop/$category" params={{ category: c.slug }} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Customer care">
          <h2 className={heading}>Customer Care</h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/about" className={link}>
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className={link}>
                Contact Us
              </Link>
            </li>
            {whatsapp ? (
              <li>
                <a href={whatsapp} target="_blank" rel="noreferrer" className={link}>
                  WhatsApp Us
                </a>
              </li>
            ) : null}
            <li>
              <Link to="/faq" className={link}>
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link to="/delivery" className={link}>
                Delivery Information
              </Link>
            </li>
            <li>
              <Link to="/returns" className={link}>
                Returns and Refunds
              </Link>
            </li>
            <li>
              <Link to="/privacy" className={link}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className={link}>
                Terms and Conditions
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Stay in the Know</h2>
          <p className="mt-5 mb-5 text-sm leading-relaxed text-ivory/75">
            New arrivals, exclusive offers and updates from Montclair Supply.
          </p>
          <NewsletterForm source="footer" tone="dark" />
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="shell flex flex-col gap-2 py-6 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Montclair Supply. All rights reserved.</p>
          <p className="tracking-[0.2em] uppercase">{site.secondarySlogan}</p>
        </div>
      </div>
    </footer>
  );
}
