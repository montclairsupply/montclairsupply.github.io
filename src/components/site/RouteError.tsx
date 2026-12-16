import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { ctaOutline, ctaPrimary } from "./cta";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell py-28 text-center">
      <h1 className="text-4xl text-forest">This page didn't load</h1>
      <p className="mt-4 text-sm text-charcoal/75">Please try again in a moment.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          className={ctaPrimary}
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try Again
        </button>
        <Link to="/" className={ctaOutline}>
          Go Home
        </Link>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="shell py-28 text-center">
      <h1 className="text-4xl text-forest">We couldn't find that page</h1>
      <p className="mt-4 text-sm text-charcoal/75">It may have been moved or is no longer available.</p>
      <Link to="/shop" className={`${ctaPrimary} mt-8`}>
        Shop All
      </Link>
    </div>
  );
}
