import { createFileRoute } from "@tanstack/react-router";

import { InfoPage, type InfoSection } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

const sections: InfoSection[] = [
  {
    "heading": "Using this website",
    "body": [
      "By using this website you agree to these terms. If you do not agree with them, please do not use the website."
    ]
  },
  {
    "heading": "Products and prices",
    "body": [
      "All prices are shown in South African Rand (ZAR). We take care to describe and photograph our products accurately; if we find an error in a description or price, we will contact you before processing your order."
    ]
  },
  {
    "heading": "Orders",
    "body": [
      "Your order is confirmed once you receive an order confirmation by email. If we are unable to fulfil an order, we will let you know and refund any payment made for it."
    ]
  },
  {
    "heading": "Delivery and returns",
    "body": [
      "Delivery is covered on our Delivery Information page and returns on our Returns and Refunds page."
    ]
  },
  {
    "heading": "Governing law",
    "body": [
      "These terms are governed by the laws of South Africa. Nothing in them limits your rights under the Consumer Protection Act."
    ]
  }
];

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: pageMeta("Terms and Conditions", "The terms that apply when you use the Montclair Supply website and place an order."),
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Terms and Conditions"
      intro="These terms apply when you use this website and place an order with Montclair Supply."
      sections={sections}
    />
  );
}
