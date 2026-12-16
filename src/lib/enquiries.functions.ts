// GitHub Pages is static hosting, so there are no server functions here.
// The original server version (Supabase + email) is kept in reference/server-only/.
// Contact messages open WhatsApp with the message already typed.
// Newsletter sign-ups are saved to Supabase when VITE_SUPABASE_URL and
// VITE_SUPABASE_PUBLISHABLE_KEY are set (see README), otherwise they open WhatsApp too.
import { contactSchema, newsletterSchema } from "./enquiries";
import { site } from "./site";

function openWhatsApp(text: string) {
  if (typeof window === "undefined" || !site.whatsappNumber) return;
  window.open(`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

export async function submitContact({ data }: { data: unknown }) {
  const d = contactSchema.parse(data);
  if (d.trap) return { ok: true as const }; // a bot
  openWhatsApp(
    [
      "Hello Montclair Supply,",
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      d.phone ? `Phone: ${d.phone}` : "",
      d.topic ? `Topic: ${d.topic}` : "",
      "",
      d.message,
    ]
      .filter((line, i) => line !== "" || i > 4)
      .join("\n"),
  );
  return { ok: true as const };
}

export async function subscribeNewsletter({ data }: { data: unknown }) {
  const d = newsletterSchema.parse(data);
  if (import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]) {
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: d.email, source: d.source ?? null });
    // 23505: already subscribed, which counts as success for the visitor.
    if (error && error.code !== "23505") return { ok: false as const };
    return { ok: true as const };
  }
  openWhatsApp(`Hello Montclair Supply, please add ${d.email} to your newsletter.`);
  return { ok: true as const };
}
