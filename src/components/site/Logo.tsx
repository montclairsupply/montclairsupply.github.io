import { cn } from "@/lib/utils";

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span
      className={cn(
        "inline-flex flex-col items-center leading-none",
        tone === "dark" ? "text-forest" : "text-ivory",
        className,
      )}
    >
      <span className="font-display text-[1.35em] font-medium tracking-[0.22em] pl-[0.22em]">
        MONTCLAIR
      </span>
      <span className="mt-[0.55em] font-sans text-[0.5em] font-medium tracking-[0.62em] pl-[0.62em] opacity-80">
        SUPPLY
      </span>
    </span>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 items-center justify-center border border-beige bg-forest font-display text-xl text-ivory",
        className,
      )}
    >
      M
    </span>
  );
}
