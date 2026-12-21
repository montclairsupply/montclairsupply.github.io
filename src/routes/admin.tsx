import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ProductForm } from "@/components/admin/ProductForm";
import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { PageIntro } from "@/components/site/InfoPage";
import { supabase } from "@/integrations/supabase/client";
import { findCategory } from "@/lib/catalogue";
import { deleteProductImages } from "@/lib/images";
import { formatZar } from "@/lib/money";
import { backendConfigured, productsQuery, type Product } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [...pageMeta("Manage Products", "Montclair Supply store admin."), { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

const field =
  "mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden transition-colors focus:border-forest";
const label = "text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-forest";

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-xl border border-border bg-card p-10 text-center">{children}</div>;
}

function Admin() {
  return (
    <>
      <PageIntro eyebrow="Store Admin" title="Manage Products" />
      <div className="shell py-12 md:py-20">{backendConfigured ? <Gate /> : <NotConfigured />}</div>
    </>
  );
}

function NotConfigured() {
  return (
    <Panel>
      <h2 className="text-2xl text-forest">The product database isn't connected yet</h2>
      <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
        Add the Supabase project URL and key to the site settings and rebuild. The README explains how.
      </p>
    </Panel>
  );
}

function Gate() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-sage" />
      </div>
    );
  }
  return session ? <AdminArea session={session} /> : <Login />;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) setError("That email and password didn't match. Please try again.");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-6 border border-border bg-card p-10">
      <h2 className="text-2xl text-forest">Sign in</h2>
      <label className="block">
        <span className={label}>Email</span>
        <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
      </label>
      <label className="block">
        <span className={label}>Password</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className={`${ctaPrimary} w-full`}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : "Sign in"}
      </button>
    </form>
  );
}

function AdminArea({ session }: { session: Session }) {
  const signOut = () => void supabase.auth.signOut();
  const access = useQuery({
    queryKey: ["is-admin", session.user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
      if (error) throw new Error(error.message);
      return Boolean(data);
    },
  });

  if (access.isPending) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-sage" />
      </div>
    );
  }
  if (!access.data) {
    return (
      <Panel>
        <h2 className="text-2xl text-forest">No access</h2>
        <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
          {session.user.email} isn't set up to manage this store.
        </p>
        <button type="button" onClick={signOut} className={`${ctaOutline} mt-8`}>
          Sign out
        </button>
      </Panel>
    );
  }
  return <Dashboard email={session.user.email ?? ""} signOut={signOut} />;
}

function Dashboard({ email, signOut }: { email: string; signOut: () => void }) {
  const queryClient = useQueryClient();
  const { data, isPending, error } = useQuery(productsQuery());
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [filter, setFilter] = useState("");

  if (editing) {
    return (
      <div className="mx-auto max-w-4xl">
        <ProductForm key={editing === "new" ? "new" : editing.id} product={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
      </div>
    );
  }

  const products = (data ?? []).filter((p) => p.title.toLowerCase().includes(filter.trim().toLowerCase()));

  async function toggleVisible(p: Product) {
    const { error: err } = await supabase.from("products").update({ visible: !p.visible }).eq("id", p.id);
    if (err) toast.error(`Couldn't update: ${err.message}`);
    else await queryClient.invalidateQueries({ queryKey: ["products"] });
  }

  async function remove(p: Product) {
    if (!window.confirm(`Delete “${p.title}”? This can't be undone. (To just hide it, use the eye button instead.)`)) return;
    const { error: err } = await supabase.from("products").delete().eq("id", p.id);
    if (err) {
      toast.error(`Couldn't delete: ${err.message}`);
      return;
    }
    await deleteProductImages(p.images).catch(() => {});
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    toast.success("Product deleted");
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-charcoal/70">
          Signed in as {email} ·{" "}
          <button type="button" onClick={signOut} className="cursor-pointer border-b border-forest text-forest">
            Sign out
          </button>
        </p>
        <button type="button" onClick={() => setEditing("new")} className={ctaPrimary}>
          <Plus className="size-4" /> Add product
        </button>
      </div>

      {isPending ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-sage" />
        </div>
      ) : error ? (
        <p role="alert" className="mt-10 text-sm text-destructive">
          Couldn't load products: {error.message}
        </p>
      ) : (data ?? []).length === 0 ? (
        <Panel>
          <h2 className="mt-4 text-2xl text-forest">No products yet</h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            Add your first product with a photo and a price. It appears in the shop straight away.
          </p>
        </Panel>
      ) : (
        <>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search your products"
            aria-label="Search your products"
            className={`${field} mt-8 max-w-sm`}
          />
          <ul className="mt-6 divide-y divide-border border border-border bg-card">
            {products.map((p) => (
              <li key={p.id} className="flex items-center gap-4 p-4">
                <div className="size-16 shrink-0 overflow-hidden bg-muted">
                  {p.images[0] ? <img src={p.images[0]} alt="" className="size-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal">{p.title}</p>
                  <p className="mt-1 text-xs text-charcoal/65">
                    {findCategory(p.category)?.navLabel ?? p.category} · {p.sizes.length > 0 ? "from " : ""}{formatZar(p.price)}
                    {p.sizes.length > 0 ? ` · ${p.sizes.length} sizes` : ""}
                    {p.colors.length > 0 ? ` · ${p.colors.length} colours` : ""}
                    {!p.inStock ? " · Sold out" : ""}
                    {!p.visible ? " · Hidden" : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => void toggleVisible(p)}
                    aria-label={p.visible ? `Hide ${p.title}` : `Show ${p.title}`}
                    className="inline-flex size-10 cursor-pointer items-center justify-center text-forest hover:bg-muted"
                  >
                    {p.visible ? <Eye className="size-4" strokeWidth={1.5} /> : <EyeOff className="size-4" strokeWidth={1.5} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    aria-label={`Edit ${p.title}`}
                    className="inline-flex size-10 cursor-pointer items-center justify-center text-forest hover:bg-muted"
                  >
                    <Pencil className="size-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(p)}
                    aria-label={`Delete ${p.title}`}
                    className="inline-flex size-10 cursor-pointer items-center justify-center text-destructive hover:bg-muted"
                  >
                    <Trash2 className="size-4" strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
