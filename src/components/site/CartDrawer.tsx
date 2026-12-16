import { Link } from "@tanstack/react-router";
import { Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatZar } from "@/lib/money";
import { useCartStore } from "@/stores/cartStore";

import { ctaPrimary } from "./cta";

const qtyButton =
  "inline-flex size-7 items-center justify-center border border-border text-forest hover:bg-muted cursor-pointer disabled:opacity-50";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const { items, isLoading, isSyncing, updateQuantity, removeItem, getCheckoutUrl, syncCart } =
    useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + Number.parseFloat(item.price.amount) * item.quantity,
    0,
  );

  useEffect(() => {
    if (isOpen) void syncCart();
  }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      window.open(checkoutUrl, "_blank");
      setIsOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        className="relative inline-flex size-10 items-center justify-center text-forest transition-colors hover:bg-muted cursor-pointer"
        aria-label={`Shopping basket, ${totalItems} item${totalItems === 1 ? "" : "s"}`}
      >
        <ShoppingBag className="size-5" strokeWidth={1.5} />
        {totalItems > 0 ? (
          <span className="absolute top-0.5 right-0.5 inline-flex size-4.5 items-center justify-center rounded-full bg-forest text-[0.625rem] font-semibold text-ivory">
            {totalItems}
          </span>
        ) : null}
      </SheetTrigger>
      <SheetContent side="right" className="flex h-full w-full flex-col bg-background sm:max-w-md">
        <SheetHeader className="shrink-0 text-left">
          <SheetTitle className="font-display text-2xl font-medium text-forest">Your Basket</SheetTitle>
          <SheetDescription>
            {totalItems === 0
              ? "Your basket is empty"
              : `${totalItems} item${totalItems === 1 ? "" : "s"} in your basket`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <ShoppingBag className="size-8 text-sage" strokeWidth={1.25} />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Browse our collections to find what you need.
            </p>
            <Link to="/shop" onClick={() => setIsOpen(false)} className={`${ctaPrimary} mt-8`}>
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto pt-4 pr-1">
              {items.map((item) => {
                const image = item.product.node.images.edges[0]?.node;
                const options = item.selectedOptions
                  .filter((o) => o.name !== "Title")
                  .map((o) => o.value)
                  .join(" · ");
                return (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <div className="size-20 shrink-0 overflow-hidden bg-muted">
                      {image ? (
                        <img src={image.url} alt={item.product.node.title} className="size-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-sans text-sm font-medium text-charcoal">
                        {item.product.node.title}
                      </h3>
                      {options ? <p className="mt-1 text-xs text-muted-foreground">{options}</p> : null}
                      <p className="mt-2 text-sm font-medium text-forest">{formatZar(item.price.amount)}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          className={qtyButton}
                          aria-label="Decrease quantity"
                          disabled={isLoading}
                          onClick={() => void updateQuantity(item.variantId, item.quantity - 1)}
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          className={qtyButton}
                          aria-label="Increase quantity"
                          disabled={isLoading}
                          onClick={() => void updateQuantity(item.variantId, item.quantity + 1)}
                        >
                          <Plus className="size-3" />
                        </button>
                        <button
                          type="button"
                          className="ml-auto inline-flex size-7 items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer"
                          aria-label={`Remove ${item.product.node.title}`}
                          disabled={isLoading}
                          onClick={() => void removeItem(item.variantId)}
                        >
                          <Trash2 className="size-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="shrink-0 space-y-4 border-t border-border pt-5">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-forest">Subtotal</span>
                <span className="font-display text-2xl text-forest">{formatZar(totalPrice)}</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Delivery options and any discount code are applied at checkout.
              </p>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isLoading || isSyncing}
                className={`${ctaPrimary} w-full`}
              >
                {isLoading || isSyncing ? <Loader2 className="size-4 animate-spin" /> : "Secure Checkout"}
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
