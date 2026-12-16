import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import { contactTopics } from "@/lib/enquiries";
import { submitContact } from "@/lib/enquiries.functions";
import { pageMeta } from "@/lib/seo";
import { site, whatsappHref } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta(
      "Contact Us",
      "Get in touch with Montclair Supply about products, orders, delivery or returns. Send us a message or enquire on WhatsApp.",
    ),
  }),
  component: Contact,
});

const field =
  "mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden transition-colors focus:border-forest";
const label = "text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-forest";

function Contact() {
  const whatsapp = whatsappHref();
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const mutation = useMutation({
    mutationFn: submitContact,
    onSuccess: (result) => (result.ok ? setSent(true) : setFailed(true)),
    onError: () => setFailed(true),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailed(false);
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    mutation.mutate({
      data: {
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        topic: value("topic"),
        message: value("message"),
        trap: value("company_website"),
      },
    });
  }

  return (
    <>
      <PageIntro
        eyebrow="Contact Us"
        title="We're Here to Help."
        intro="Questions about a product, an order, delivery or a return? Send us a message and we'll get back to you."
      />
      <div className="shell grid gap-16 py-16 md:py-24 lg:grid-cols-[3fr_2fr] lg:gap-24">
        <div>
          {sent ? (
            <div className="border border-border bg-card p-10" role="status">
              <h2 className="text-3xl text-forest">Thank you for your message.</h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
                Your message is ready in WhatsApp. Press send there and we will reply as soon as we can.
              </p>
              <Link to="/shop" className={`${ctaOutline} mt-8`}>
                Continue Shopping
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6">
              <h2 className="text-3xl text-forest">Send us a message</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className={label}>Name</span>
                  <input name="name" required maxLength={100} autoComplete="name" className={field} />
                </label>
                <label className="block">
                  <span className={label}>Email</span>
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={255}
                    autoComplete="email"
                    className={field}
                  />
                </label>
                <label className="block">
                  <span className={label}>Phone (optional)</span>
                  <input name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} />
                </label>
                <label className="block">
                  <span className={label}>Topic</span>
                  <select name="topic" className={field} defaultValue={contactTopics[0]}>
                    {contactTopics.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className={label}>Message</span>
                <textarea name="message" required maxLength={2000} rows={6} className={field} />
              </label>
              <input
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="absolute left-[-9999px] size-px opacity-0"
              />
              {failed ? (
                <p role="alert" className="text-sm text-destructive">
                  We couldn't send your message. Please check your details and try again.
                </p>
              ) : null}
              <button type="submit" disabled={mutation.isPending} className={ctaPrimary}>
                {mutation.isPending ? "Sending…" : "Send Message"}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-10">
          {whatsapp ? (
            <div className="bg-forest p-10 text-ivory">
              <p className="eyebrow text-beige">WhatsApp</p>
              <h2 className="mt-4 text-2xl">Prefer to chat?</h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80">
                Send us your enquiry on WhatsApp.
              </p>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex items-center gap-2 bg-ivory px-6 py-3.5 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-forest transition-colors hover:bg-beige"
              >
                <MessageCircle className="size-4" strokeWidth={1.5} />
                Enquire on WhatsApp
              </a>
            </div>
          ) : null}
          {site.contactEmail ? (
            <div>
              <p className="eyebrow text-sage">Email</p>
              <a href={`mailto:${site.contactEmail}`} className="mt-3 block text-lg text-forest">
                {site.contactEmail}
              </a>
            </div>
          ) : null}
          <div>
            <p className="eyebrow text-sage">Quick answers</p>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
              Many common questions about orders, payments, delivery and returns are answered in our
              FAQ.
            </p>
            <Link
              to="/faq"
              className="mt-4 inline-block border-b border-forest pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-forest"
            >
              Read the FAQ
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
