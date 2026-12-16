import { useEffect } from "react";
import { toast } from "sonner";

import { useCartStore } from "@/stores/cartStore";

// Call once in the root layout: loads the saved basket, then keeps it in step with the live catalogue.
export function useCartSync() {
  const syncCart = useCartStore((state) => state.syncCart);

  useEffect(() => {
    const run = () =>
      void syncCart().then((changed) => {
        if (changed) toast("Your basket was updated to match our latest prices and stock.");
      });
    void Promise.resolve(useCartStore.persist?.rehydrate()).then(run);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") run();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [syncCart]);
}
