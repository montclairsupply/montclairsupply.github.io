const base =
  "inline-flex items-center justify-center gap-2 px-8 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer";

export const ctaPrimary = `${base} bg-primary text-primary-foreground hover:bg-primary/90`;
export const ctaOutline = `${base} border border-primary text-primary hover:bg-primary hover:text-primary-foreground`;
export const ctaLight = `${base} bg-ivory text-forest hover:bg-beige`;
export const ctaLightOutline = `${base} border border-ivory/70 text-ivory hover:bg-ivory hover:text-forest`;
