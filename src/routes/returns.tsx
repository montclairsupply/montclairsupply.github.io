import { createFileRoute } from "@tanstack/react-router";

import { InfoPage, type InfoSection } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

const sections: InfoSection[] = [
  {
    "heading": "If there is a problem with your order",
    "body": [
      "Please contact us as soon as you can with your order details and a description of the problem. Photographs are helpful where a product arrived damaged or is not what you ordered."
    ]
  },
  {
    "heading": "How returns work",
    "body": [
      "Once we have your details, we will confirm the next steps for your specific order by email."
    ]
  },
  {
    "heading": "Your rights",
    "body": [
      "Nothing on this page limits the rights you have as a consumer under South African law, including the Consumer Protection Act."
    ]
  }
];

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: pageMeta("Returns and Refunds", "What to do if there is a problem with your Montclair Supply order."),
  }),
  component: ReturnsPage,
});

function ReturnsPage() {
  return (
    <InfoPage
      eyebrow="Customer Care"
      title="Returns and Refunds"
      intro="If something isn't right with your order, we want to hear about it."
      sections={sections}
    />
  );
}
