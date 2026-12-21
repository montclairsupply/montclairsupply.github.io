import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Star, Trash2, Upload, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { ctaOutline, ctaPrimary } from "@/components/site/cta";
import { supabase } from "@/integrations/supabase/client";
import { categories } from "@/lib/catalogue";
import { deleteProductImages, uploadProductImage } from "@/lib/images";
import {
  colourPresets,
  productLabels,
  sizePresets,
  slugify,
  type Product,
  type ProductColor,
} from "@/lib/products";

const field =
  "mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden transition-colors focus:border-forest";
const label =
  "text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-forest";
const hint = "mt-2 text-xs text-charcoal/60";

const schema = z.object({
  title: z.string().trim().min(1, "Please enter a product name").max(160),
  description: z.string().trim().max(4000),
  category: z.string().min(1, "Please choose a category"),
  price: z
    .number({ error: "Please enter a price" })
    .min(0, "Price can't be negative")
    .max(1_000_000),
  compareAt: z.number().min(0).max(1_000_000).nullable(),
});

const toNumber = (v: string) =>
  v.trim() === "" ? null : Number(v.replace(",", "."));

export function ProductForm({
  product,
  onDone,
}: {
  product: Product | null;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState(
    product?.category ?? categories[0]?.slug ?? "",
  );
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [compareAt, setCompareAt] = useState(
    product?.compareAtPrice != null ? String(product.compareAtPrice) : "",
  );
  const [tags, setTags] = useState<string[]>(product?.labels ?? []);
  const [hasSizes, setHasSizes] = useState((product?.sizes.length ?? 0) > 0);
  const [sizes, setSizes] = useState<Array<{ name: string; price: string }>>(
    product?.sizes.map((s) => ({ name: s.name, price: String(s.price) })) ?? [],
  );
  const [newSize, setNewSize] = useState("");
  const [hasColors, setHasColors] = useState((product?.colors.length ?? 0) > 0);
  const [colors, setColors] = useState<ProductColor[]>(product?.colors ?? []);
  const [newName, setNewName] = useState("");
  const [newHex, setNewHex] = useState("#1e3a5f");
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [visible, setVisible] = useState(product?.visible ?? true);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploaded, setUploaded] = useState<string[]>([]); // uploaded in this session, not saved yet
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file);
        setImages((prev) => [...prev, url]);
        setUploaded((prev) => [...prev, url]);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "A photo couldn't be uploaded.",
      );
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function toggleSizes(on: boolean) {
    setHasSizes(on);
    // First time: start from Small / Medium / Large, using any price already typed.
    if (on && sizes.length === 0)
      setSizes(sizePresets.map((name) => ({ name, price })));
  }

  function addSize() {
    const name = newSize.trim();
    if (!name) return;
    if (sizes.some((x) => x.name.trim().toLowerCase() === name.toLowerCase())) {
      setError(`${name} has already been added.`);
      return;
    }
    setError(null);
    setSizes((prev) => [...prev, { name, price: "" }]);
    setNewSize("");
  }

  function addColor(c: ProductColor) {
    const name = c.name.trim();
    if (!name) return;
    if (colors.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
      setError(`${name} has already been added.`);
      return;
    }
    setError(null);
    setColors((prev) => [...prev, { name, hex: c.hex }]);
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url));
  }

  function makeMain(url: string) {
    setImages((prev) => [url, ...prev.filter((u) => u !== url)]);
  }

  async function cancel() {
    if (uploaded.length > 0)
      await deleteProductImages(uploaded).catch(() => {});
    onDone();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const parsed = schema.safeParse({
      title,
      description,
      category,
      price: hasSizes ? 0 : toNumber(price), // with sizes, each size carries its own price
      compareAt: hasSizes ? null : toNumber(compareAt),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    const d = parsed.data;
    let sizeList: Array<{ name: string; price: number }> = [];
    if (hasSizes) {
      if (sizes.length === 0) {
        setError(
          "Add at least one size, or untick “This product comes in different sizes”.",
        );
        return;
      }
      const seen = new Set<string>();
      for (const row of sizes) {
        const name = row.name.trim();
        const amount = toNumber(row.price);
        if (!name) {
          setError("Every size needs a name.");
          return;
        }
        if (seen.has(name.toLowerCase())) {
          setError(`${name} appears twice. Each size can only be listed once.`);
          return;
        }
        seen.add(name.toLowerCase());
        if (
          amount === null ||
          !Number.isFinite(amount) ||
          amount < 0 ||
          amount > 1_000_000
        ) {
          setError(`Please enter a price for ${name}.`);
          return;
        }
        sizeList.push({ name, price: amount });
      }
    }
    if (hasColors && colors.length === 0) {
      setError(
        "Add at least one colour, or untick “This product comes in different colours”.",
      );
      return;
    }
    setSaving(true);
    const values = {
      title: d.title,
      description: d.description,
      category: d.category,
      price: hasSizes ? Math.min(...sizeList.map((x) => x.price)) : d.price, // with sizes: the lowest, shown as “From R…”
      compare_at_price: hasSizes ? null : d.compareAt,
      sizes: hasSizes ? sizeList : [],
      labels: tags,
      in_stock: inStock,
      visible,
      images,
      colors: hasColors
        ? colors.map((c) => ({ name: c.name, hex: c.hex }))
        : [], // unticked = no colour choice
    };
    const result = product
      ? await supabase.from("products").update(values).eq("id", product.id)
      : await supabase
          .from("products")
          .insert({ ...values, slug: slugify(d.title) });
    setSaving(false);
    if (result.error) {
      setError(`Couldn't save: ${result.error.message}`);
      return;
    }
    // Photos taken off this product (or uploaded then removed) are no longer needed.
    const dropped = [...(product?.images ?? []), ...uploaded].filter(
      (u) => !images.includes(u),
    );
    if (dropped.length > 0) await deleteProductImages(dropped).catch(() => {});
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    toast.success(product ? "Product updated" : "Product added", {
      description: d.title,
    });
    onDone();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-8 border border-border bg-card p-6 md:p-10"
    >
      <h2 className="text-3xl text-forest">
        {product ? "Edit product" : "Add a product"}
      </h2>

      <div>
        <p className={label}>Photos</p>
        <p className={hint}>
          The first photo is the main one shown in the shop. You can add
          several.
        </p>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {images.map((url, i) => (
            <li key={url} className="relative">
              <img
                src={url}
                alt={`Product photo ${i + 1}`}
                className="aspect-square w-full bg-muted object-cover"
              />
              {i === 0 ? (
                <span className="absolute top-1 left-1 bg-forest px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-widest text-ivory">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeMain(url)}
                  aria-label="Make this the main photo"
                  className="absolute top-1 left-1 inline-flex size-6 cursor-pointer items-center justify-center bg-ivory/90 text-forest"
                >
                  <Star className="size-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => removeImage(url)}
                aria-label="Remove this photo"
                className="absolute top-1 right-1 inline-flex size-6 cursor-pointer items-center justify-center bg-ivory/90 text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-forest/50 text-xs text-forest hover:bg-muted disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Upload className="size-5" strokeWidth={1.5} />
              )}
              {uploading ? "Uploading" : "Add photos"}
            </button>
          </li>
        </ul>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => void onFiles(e.target.files)}
        />
      </div>

      <label className="block">
        <span className={label}>Product name</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          required
          className={field}
        />
      </label>

      <div className="grid gap-6 sm:grid-cols-3">
        {!hasSizes ? (
          <>
            <label className="block">
              <span className={label}>Price (R)</span>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputMode="decimal"
                required
                placeholder="e.g. 149.99"
                className={field}
              />
            </label>
            <label className="block">
              <span className={label}>Old price (optional)</span>
              <input
                value={compareAt}
                onChange={(e) => setCompareAt(e.target.value)}
                inputMode="decimal"
                placeholder="Shown crossed out"
                className={field}
              />
            </label>
          </>
        ) : null}
        <label className="block">
          <span className={label}>Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={field}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={hasSizes}
            onChange={(e) => toggleSizes(e.target.checked)}
            className="size-4 accent-forest"
          />
          <span className={label}>This product comes in different sizes</span>
        </label>
        {hasSizes ? (
          <div className="mt-4 space-y-5 border border-border p-5">
            <p className="text-xs text-charcoal/60">
              Set a price for each size. Shoppers see the price change as they
              pick a size. Remove any size you don’t offer, or add your own (for
              example XL or A4).
            </p>
            <ul className="space-y-3">
              {sizes.map((row, i) => (
                <li key={i} className="flex items-end gap-3">
                  <label className="block min-w-0 flex-1">
                    <span className={label}>Size</span>
                    <input
                      value={row.name}
                      maxLength={30}
                      onChange={(e) =>
                        setSizes((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, name: e.target.value } : r,
                          ),
                        )
                      }
                      className={field}
                    />
                  </label>
                  <label className="block w-36">
                    <span className={label}>Price (R)</span>
                    <input
                      value={row.price}
                      inputMode="decimal"
                      placeholder="e.g. 89.99"
                      onChange={(e) =>
                        setSizes((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, price: e.target.value } : r,
                          ),
                        )
                      }
                      className={field}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSizes((prev) => prev.filter((_, j) => j !== i))
                    }
                    aria-label={`Remove ${row.name || "this size"}`}
                    className="mb-0.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-destructive hover:bg-muted"
                  >
                    <Trash2 className="size-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSize();
                  }
                }}
                maxLength={30}
                aria-label="New size name"
                placeholder="Another size, e.g. XL"
                className="min-w-0 flex-1 border border-input bg-card px-4 py-3 text-sm outline-hidden transition-colors focus:border-forest"
              />
              <button type="button" onClick={addSize} className={ctaOutline}>
                Add size
              </button>
            </div>
          </div>
        ) : (
          <p className={hint}>
            Leave this unticked if the product only comes in one size.
          </p>
        )}
      </div>

      <label className="block">
        <span className={label}>Description</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          maxLength={4000}
          className={field}
        />
      </label>

      <div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={hasColors}
            onChange={(e) => setHasColors(e.target.checked)}
            className="size-4 accent-forest"
          />
          <span className={label}>This product comes in different colours</span>
        </label>
        {hasColors ? (
          <div className="mt-4 space-y-5 border border-border p-5">
            {colors.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center gap-2 border border-border py-1 pr-1 pl-2 text-sm"
                  >
                    <span
                      className="size-4 border border-charcoal/25"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                    <button
                      type="button"
                      onClick={() =>
                        setColors((prev) =>
                          prev.filter((x) => x.name !== c.name),
                        )
                      }
                      aria-label={`Remove ${c.name}`}
                      className="inline-flex size-6 cursor-pointer items-center justify-center text-destructive hover:bg-muted"
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-charcoal/60">No colours added yet.</p>
            )}

            <div>
              <p className={label}>Quick add</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {colourPresets
                  .filter((p) => !colors.some((c) => c.name === p.name))
                  .map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => addColor(p)}
                      className="flex cursor-pointer items-center gap-2 border border-border px-2.5 py-1.5 text-xs text-charcoal hover:bg-muted"
                    >
                      <span
                        className="size-3.5 border border-charcoal/25"
                        style={{ backgroundColor: p.hex }}
                      />
                      {p.name}
                    </button>
                  ))}
              </div>
            </div>

            <div>
              <p className={label}>Or add your own</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <input
                  type="color"
                  value={newHex}
                  onChange={(e) => setNewHex(e.target.value)}
                  aria-label="Pick the colour"
                  className="size-11 cursor-pointer border border-input bg-card p-1"
                />
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addColor({ name: newName, hex: newHex });
                      setNewName("");
                    }
                  }}
                  maxLength={40}
                  placeholder="Colour name, e.g. Sage Green"
                  className="min-w-0 flex-1 border border-input bg-card px-4 py-3 text-sm outline-hidden transition-colors focus:border-forest"
                />
                <button
                  type="button"
                  onClick={() => {
                    addColor({ name: newName, hex: newHex });
                    setNewName("");
                  }}
                  className={ctaOutline}
                >
                  Add colour
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className={hint}>
            Leave this unticked if the product only comes in one colour.
          </p>
        )}
      </div>

      <fieldset>
        <legend className={label}>Badges</legend>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3">
          {productLabels.map((l) => (
            <label
              key={l.tag}
              className="flex cursor-pointer items-center gap-2 text-sm text-charcoal"
            >
              <input
                type="checkbox"
                checked={tags.includes(l.tag)}
                onChange={(e) =>
                  setTags((prev) =>
                    e.target.checked
                      ? [...prev, l.tag]
                      : prev.filter((t) => t !== l.tag),
                  )
                }
                className="size-4 accent-forest"
              />
              {l.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-x-10 gap-y-3 border-t border-border pt-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="size-4 accent-forest"
          />
          In stock{" "}
          <span className="text-charcoal/55">(untick to show “Sold Out”)</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="size-4 accent-forest"
          />
          Show in the shop{" "}
          <span className="text-charcoal/55">(untick to hide)</span>
        </label>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={saving || uploading}
          className={ctaPrimary}
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : product ? (
            "Save changes"
          ) : (
            "Add product"
          )}
        </button>
        <button
          type="button"
          onClick={() => void cancel()}
          disabled={saving}
          className={ctaOutline}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
