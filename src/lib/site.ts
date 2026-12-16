// Store-wide settings the owner changes in one place. Empty values hide the element they feed.
export const site = {
  name: "Montclair Supply",
  slogan: "Quality in Every Detail.",
  secondarySlogan: "Shop Smarter. Live Better.",
  description:
    "Carefully selected stationery, educational supplies, drawing and technical equipment and office essentials, delivered across South Africa.",
  // Shown in the slim bar at the very top of every page. Leave the list empty to hide the bar.
  announcements: ["Welcome to Montclair Supply — Quality in Every Detail."],
  // WhatsApp number in international format without "+", such as 27821234567. Empty hides WhatsApp.
  whatsappNumber: "27769848287",
  whatsappMessage: "Hello Montclair Supply, I have an enquiry.",
  contactEmail: "",
  // Social profiles: { label: "Instagram", href: "https://..." }. Empty hides the list.
  socials: [] as { label: string; href: string }[],
};

export function whatsappHref(): string | null {
  if (!site.whatsappNumber) return null;
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappMessage)}`;
}
