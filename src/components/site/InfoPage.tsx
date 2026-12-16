import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { ctaOutline } from "./cta";

export function PageIntro({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="border-b border-border bg-muted/60">
      <div className="shell py-16 text-center md:py-24">
        <p className="eyebrow text-sage">{eyebrow}</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl text-forest md:text-5xl">{title}</h1>
        {intro ? (
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-charcoal/75">{intro}</p>
        ) : null}
      </div>
    </div>
  );
}

export type InfoSection = { heading: string; body: string[] };

export function InfoPage({
  eyebrow,
  title,
  intro,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  sections: InfoSection[];
  children?: ReactNode;
}) {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title} {...(intro ? { intro } : {})} />
      <div className="shell py-16 md:py-24">
        <div className="mx-auto max-w-2xl space-y-12">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-2xl text-forest">{s.heading}</h2>
              <div className="mt-4 space-y-4 text-[0.95rem] leading-relaxed text-charcoal/80">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
          {children}
          <div className="border-t border-border pt-10">
            <p className="text-sm text-charcoal/75">Need help with something specific?</p>
            <Link to="/contact" className={`${ctaOutline} mt-5`}>
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
