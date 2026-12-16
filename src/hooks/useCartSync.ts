import { useEffect } from "react";

import { useCartStore } from "@/stores/cartStore";

// Call once in the root layout: loads the saved cart and clears it after a completed checkout.
export function useCartSync() {
  const syncCart = useCartStore((state) => state.syncCart);

  useEffect(() => {
    void Promise.resolve(useCartStore.persist?.rehydrate()).then(() => syncCart());
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void syncCart();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [syncCart]);
}
