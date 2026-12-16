import { createFileRoute, Link } from "@tanstack/react-router";

import { ctaOutline } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageMeta } from "@/lib/seo";

const groups = [
  {
    title: "Orders",
    items: [
      {
        q: "How do I place an order?",
        a: "Browse or search for the products you need, add them to your basket and follow the steps at checkout. You'll see a full summary of your order before you pay.",
      },
      {
        q: "Will I receive confirmation of my order?",
        a: "Yes. Once your order has been placed, a confirmation is sent to the email address you provide at checkout.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "Please contact us as soon as possible with your order details and we'll let you know what can be done.",
      },
    ],
  },
  {
    title: "Payments",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "The payment methods available for your order are shown at checkout before you pay.",
      },
      {
        q: "Which currency are prices shown in?",
        a: "All prices are shown in South African Rand (ZAR).",
      },
      {
        q: "Do you offer discount codes?",
        a: "When a discount code is available, you can enter it at checkout and the saving is shown before you pay.",
      },
    ],
  },
  {
    title: "Delivery",
    items: [
      {
        q: "Where do you deliver?",
        a: "We deliver within South Africa. The delivery and collection options available for your address are shown at checkout.",
      },
      {
        q: "How much does delivery cost?",
        a: "Delivery rates depend on your order and address, and are shown at checkout before you pay.",
      },
    ],
  },
  {
    title: "Returns",
    items: [
      {
        q: "Can I return a product?",
        a: "If there is a problem with your order, please contact us with your order details so we can help. See our Returns and Refunds page for more information.",
      },
    ],
  },
  {
    title: "Product information",
    items: [
      {
        q: "Where can I find product details?",
        a: "Each product page includes a description and the available options. If you need more detail, send us a message.",
      },
      {
        q: "What if the product I want is out of stock?",
        a: "Contact us and we'll let you know whether and when the product is expected to be available again.",
      },
    ],
  },
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: pageMeta(
      "Frequently Asked Questions",
      "Answers to common questions about ordering, payments, delivery, returns and product information at Montclair Supply.",
    ),
  }),
  component: Faq,
});

function Faq() {
  return (
    <>
      <PageIntro
        eyebrow="Help"
        title="Frequently Asked Questions"
        intro="Answers to common questions about orders, payments, delivery, returns and our products."
      />
      <div className="shell py-16 md:py-24">
        <div className="mx-auto max-w-3xl space-y-14">
          {groups.map((g) => (
            <section key={g.title}>
              <h2 className="text-2xl text-forest">{g.title}</h2>
              <Accordion type="single" collapsible className="mt-4 border-t border-border">
                {g.items.map((item) => (
                  <AccordionItem key={item.q} value={item.q} className="border-border">
                    <AccordionTrigger className="py-5 text-base font-medium text-charcoal hover:no-underline">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-6 text-[0.95rem] leading-relaxed text-charcoal/75">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
          <div className="border-t border-border pt-10 text-center">
            <p className="text-sm text-charcoal/75">Didn't find what you were looking for?</p>
            <Link to="/contact" className={`${ctaOutline} mt-5`}>
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
