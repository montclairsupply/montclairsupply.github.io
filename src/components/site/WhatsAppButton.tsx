import { MessageCircle } from "lucide-react";

import { whatsappHref } from "@/lib/site";

export function WhatsAppButton() {
  const href = whatsappHref();
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 bg-forest px-5 py-3.5 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-ivory shadow-lg transition-colors hover:bg-forest/90"
    >
      <MessageCircle className="size-4" strokeWidth={1.5} />
      WhatsApp
    </a>
  );
}
