import { createFileRoute } from "@tanstack/react-router";

import { InfoPage, type InfoSection } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

const sections: InfoSection[] = [
  {
    "heading": "Delivery within South Africa",
    "body": [
      "Montclair Supply delivers to addresses within South Africa. The delivery options available for your address are shown at checkout once you have entered your details."
    ]
  },
  {
    "heading": "Delivery rates",
    "body": [
      "Delivery rates depend on your order and delivery address. The rate for your order is shown at checkout before you pay, so there are no surprises."
    ]
  },
  {
    "heading": "Collection",
    "body": [
      "Where collection is available, it will be offered as an option at checkout."
    ]
  },
  {
    "heading": "Questions about your delivery",
    "body": [
      "If you have a question about an order that is on its way, contact us with your order details and we will help."
    ]
  }
];

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: pageMeta("Delivery Information", "How delivery and collection work at Montclair Supply, with options and rates shown at checkout."),
  }),
  component: DeliveryPage,
});

function DeliveryPage() {
  return (
    <InfoPage
      eyebrow="Customer Care"
      title="Delivery Information"
      intro="We deliver within South Africa. Your options and rates are always shown before you pay."
      sections={sections}
    />
  );
}
