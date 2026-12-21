import { formatZar } from "@/lib/money";
import { site } from "@/lib/site";
import type { CartItem } from "@/stores/cartStore";

// There is no online payment provider yet, so an order is sent to the shop on WhatsApp with the
// basket typed out. To plug in a payment gateway later, replace this one function.
export function orderHref(items: CartItem[]): string | null {
  if (!site.whatsappNumber || items.length === 0) return null;
  const base = typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}`;
  const lines = items.map(
    (i) =>
      `${i.quantity} × ${i.title}${[i.color, i.size].filter(Boolean).length ? ` (${[i.color, i.size].filter(Boolean).join(", ")})` : ""} — ${formatZar(i.price)} each = ${formatZar(i.price * i.quantity)}\n${base}#/product/${i.slug}`,
  );
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const text = [
    "Hello Montclair Supply, I'd like to place an order:",
    "",
    ...lines,
    "",
    `Total: ${formatZar(total)}`,
    "",
    "Please confirm availability, delivery and payment.",
  ].join("\n");
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
