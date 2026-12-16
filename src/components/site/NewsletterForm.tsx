import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { subscribeNewsletter } from "@/lib/enquiries.functions";
import { cn } from "@/lib/utils";

export function NewsletterForm({
  source,
  tone = "light",
}: {
  source: string;
  tone?: "light" | "dark";
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const mutation = useMutation({
    mutationFn: subscribeNewsletter,
    onSuccess: (result) => {
      if (result.ok) {
        setEmail("");
        setMessage({ ok: true, text: "Thank you — you're on the list." });
      } else {
        setMessage({ ok: false, text: "We couldn't save your email. Please try again." });
      }
    },
    onError: () => setMessage({ ok: false, text: "Please enter a valid email address." }),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    mutation.mutate({ data: { email, source } });
  }

  const dark = tone === "dark";
  return (
    <form onSubmit={onSubmit} className="w-full">
      <div
        className={cn(
          "flex items-stretch border",
          dark ? "border-ivory/40" : "border-primary/40 bg-card",
        )}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          autoComplete="email"
          className={cn(
            "min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm outline-hidden",
            dark ? "text-ivory placeholder:text-ivory/60" : "placeholder:text-muted-foreground",
          )}
        />
        <button
          type="submit"
          disabled={mutation.isPending}
          className={cn(
            "shrink-0 px-5 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer disabled:opacity-60",
            dark ? "bg-ivory text-forest hover:bg-beige" : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {mutation.isPending ? "Sending" : "Subscribe"}
        </button>
      </div>
      <p
        role="status"
        className={cn(
          "mt-3 min-h-5 text-xs",
          message?.ok === false ? (dark ? "text-beige" : "text-destructive") : dark ? "text-ivory/80" : "text-muted-foreground",
        )}
      >
        {message?.text}
      </p>
    </form>
  );
}
