import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Search, User, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { categories } from "@/lib/catalogue";

import { CartDrawer } from "./CartDrawer";
import { Logo } from "./Logo";

const navLink =
  "text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-charcoal/80 transition-colors hover:text-forest data-[status=active]:text-forest";
const iconButton =
  "inline-flex size-10 items-center justify-center text-forest transition-colors hover:bg-muted cursor-pointer";
const mobileLink = "block border-b border-border py-4 text-sm font-medium tracking-wide text-charcoal";

// The four categories named in the main navigation; the fifth is reached from Shop All.
const navCategories = categories.slice(0, 4);

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    void navigate({ to: "/shop", search: q ? { q } : {} });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="shell grid grid-cols-[1fr_auto_1fr] items-center py-4 lg:py-6">
        <div className="flex items-center gap-1">
          <Sheet>
            <SheetTrigger className={`${iconButton} lg:hidden`} aria-label="Open menu">
              <Menu className="size-5" strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-sm overflow-y-auto bg-background">
              <SheetHeader className="text-left">
                <SheetTitle className="font-display text-2xl font-medium text-forest">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </SheetHeader>
              <nav className="mt-6" aria-label="Mobile">
                <SheetClose asChild>
                  <Link to="/" className={mobileLink}>
                    Home
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/shop" className={mobileLink}>
                    Shop All
                  </Link>
                </SheetClose>
                {categories.map((c) => (
                  <SheetClose asChild key={c.slug}>
                    <Link to="/shop/$category" params={{ category: c.slug }} className={mobileLink}>
                      {c.navLabel}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link to="/about" className={mobileLink}>
                    About Us
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/contact" className={mobileLink}>
                    Contact
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/account" className={mobileLink}>
                    My Account
                  </Link>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
          <button
            type="button"
            className={iconButton}
            aria-label={searchOpen ? "Close search" : "Search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? (
              <X className="size-5" strokeWidth={1.5} />
            ) : (
              <Search className="size-5" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <Link to="/" aria-label="Montclair Supply home" className="justify-self-center">
          <Logo className="text-[0.8rem] sm:text-base lg:text-xl" />
        </Link>

        <div className="flex items-center justify-end gap-1">
          <Link to="/account" className={`${iconButton} max-sm:hidden`} aria-label="My account">
            <User className="size-5" strokeWidth={1.5} />
          </Link>
          <CartDrawer />
        </div>
      </div>

      <nav aria-label="Main" className="hidden border-t border-border lg:block">
        <ul className="shell flex items-center justify-center gap-x-9 py-4">
          <li>
            <Link to="/" className={navLink} activeOptions={{ exact: true }}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/shop" className={navLink} activeOptions={{ exact: true }}>
              Shop All
            </Link>
          </li>
          {navCategories.map((c) => (
            <li key={c.slug}>
              <Link to="/shop/$category" params={{ category: c.slug }} className={navLink}>
                {c.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/about" className={navLink}>
              About Us
            </Link>
          </li>
          <li>
            <Link to="/contact" className={navLink}>
              Contact
            </Link>
          </li>
        </ul>
      </nav>

      {searchOpen ? (
        <div className="border-t border-border bg-background">
          <form onSubmit={onSearch} role="search" className="shell flex items-center gap-3 py-4">
            <Search className="size-4 shrink-0 text-sage" strokeWidth={1.5} />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-hidden placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="shrink-0 text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-forest cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}
