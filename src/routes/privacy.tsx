import { createFileRoute } from "@tanstack/react-router";

import { InfoPage, type InfoSection } from "@/components/site/InfoPage";
import { pageMeta } from "@/lib/seo";

const sections: InfoSection[] = [
  {
    "heading": "Information we collect",
    "body": [
      "When you contact us, we collect the name, email address, phone number and message you provide. When you subscribe to our newsletter, we collect your email address. When you place an order, we collect the details needed to process and deliver it."
    ]
  },
  {
    "heading": "How we use your information",
    "body": [
      "We use your information to respond to your enquiries, to process and deliver your orders, and, where you have subscribed, to send you news and offers from Montclair Supply."
    ]
  },
  {
    "heading": "Sharing your information",
    "body": [
      "We do not sell your personal information. We share it only with service providers who help us run the store, such as payment and delivery providers, and only as far as they need it to do so."
    ]
  },
  {
    "heading": "Your choices",
    "body": [
      "You can unsubscribe from our newsletter at any time. You can also ask us what personal information we hold about you, or ask us to correct or delete it, by contacting us."
    ]
  },
  {
    "heading": "South African law",
    "body": [
      "We handle personal information in line with the Protection of Personal Information Act (POPIA)."
    ]
  }
];

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: pageMeta("Privacy Policy", "How Montclair Supply collects, uses and protects your personal information."),
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="This page explains what personal information we collect through this website and how we use it."
      sections={sections}
    />
  );
}
