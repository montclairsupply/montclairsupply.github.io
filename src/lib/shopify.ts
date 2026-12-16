import { queryOptions } from "@tanstack/react-query";
import { toast } from "sonner";

export const SHOPIFY_API_VERSION = "2026-10";
export const SHOPIFY_STORE_PERMANENT_DOMAIN = "ds2g-5dvbaz-c7.myshopify.com";
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
// Public Storefront token: safe in browser code.
const SHOPIFY_STOREFRONT_TOKEN = "16edcb30e9e8a49b69fc22e0e6b82f82";

export type Money = { amount: string; currencyCode: string };

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    tags: string[];
    availableForSale: boolean;
    priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
    images: { edges: Array<{ node: { url: string; altText: string | null } }> };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: Money;
          compareAtPrice: Money | null;
          availableForSale: boolean;
          selectedOptions: Array<{ name: string; value: string }>;
        };
      }>;
    };
    options: Array<{ name: string; values: string[] }>;
  };
}

// The owner marks a product by adding one of these tags to it in Shopify.
export const productLabels = [
  { tag: "best-seller", name: "Best Seller" },
  { tag: "new-arrival", name: "New Arrival" },
  { tag: "special-offer", name: "Special Offer" },
] as const;

export function labelsFor(product: ShopifyProduct): string[] {
  const tags = product.node.tags.map((t) => t.toLowerCase());
  return productLabels.filter((l) => tags.includes(l.tag)).map((l) => l.name);
}

export const sortOptions = [
  { value: "featured", name: "Featured" },
  { value: "newest", name: "Newest" },
  { value: "price-asc", name: "Price: low to high" },
  { value: "price-desc", name: "Price: high to low" },
  { value: "title", name: "Name: A to Z" },
] as const;

const sortMap: Record<string, { sortKey: string; reverse: boolean }> = {
  newest: { sortKey: "CREATED_AT", reverse: true },
  "price-asc": { sortKey: "PRICE", reverse: false },
  "price-desc": { sortKey: "PRICE", reverse: true },
  title: { sortKey: "TITLE", reverse: false },
};

export type ProductFilters = {
  q?: string;
  category?: string;
  label?: string;
  stock?: string;
  sort?: string;
};

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9-]/g, "");

// Builds the Shopify search text for the chosen filters; categories and labels are product tags.
export function buildProductQuery(filters: ProductFilters): string {
  const parts: string[] = [];
  const text = filters.q?.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
  if (text) parts.push(text);
  if (filters.category && slug(filters.category)) parts.push(`tag:${slug(filters.category)}`);
  if (filters.label && slug(filters.label)) parts.push(`tag:${slug(filters.label)}`);
  if (filters.stock === "in") parts.push("available_for_sale:true");
  return parts.join(" ");
}

const PRODUCT_FIELDS = `
  id
  title
  description
  handle
  tags
  availableForSale
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
  images(first: 6) { edges { node { url altText } } }
  variants(first: 50) {
    edges {
      node {
        id
        title
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        availableForSale
        selectedOptions { name value }
      }
    }
  }
  options { name values }
`;

const PRODUCTS_QUERY = `
  query GetProducts($first: Int!, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
    products(first: $first, query: $query, sortKey: $sortKey, reverse: $reverse) {
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

const PRODUCT_QUERY = `
  query GetProduct($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

// Use this for every Storefront API request.
export async function storefrontApiRequest<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data: T } | undefined> {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    if (typeof window !== "undefined") {
      toast.error("Shopify: Payment required", {
        description:
          "Shopify API access requires an active Shopify billing plan. Visit https://admin.shopify.com to upgrade.",
      });
    }
    return undefined;
  }
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data = (await response.json()) as { data: T; errors?: Array<{ message: string }> };
  if (data.errors) {
    throw new Error(`Error calling Shopify: ${data.errors.map((e) => e.message).join(", ")}`);
  }
  return data;
}

type ProductsResponse = { products: { edges: ShopifyProduct[] } };

export async function fetchProducts(filters: ProductFilters = {}, first = 48): Promise<ShopifyProduct[]> {
  const sort = filters.sort ? sortMap[filters.sort] : undefined;
  const query = buildProductQuery(filters);
  const result = await storefrontApiRequest<ProductsResponse>(PRODUCTS_QUERY, {
    first,
    ...(query ? { query } : {}),
    ...(sort ?? {}),
  });
  return result?.data.products.edges ?? [];
}

// Home page: products tagged "featured", or the newest products when none are tagged.
export async function fetchFeaturedProducts(): Promise<ShopifyProduct[]> {
  const tagged = await fetchProducts({ label: "featured" }, 8);
  if (tagged.length > 0) return tagged;
  return fetchProducts({ sort: "newest" }, 8);
}

export async function fetchProduct(handle: string): Promise<ShopifyProduct | null> {
  const result = await storefrontApiRequest<{ product: ShopifyProduct["node"] | null }>(
    PRODUCT_QUERY,
    { handle },
  );
  const node = result?.data.product;
  return node ? { node } : null;
}

export const productsQuery = (filters: ProductFilters = {}) =>
  queryOptions({
    queryKey: ["products", filters],
    queryFn: () => fetchProducts(filters),
    staleTime: 60_000,
  });

export const featuredProductsQuery = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    queryFn: fetchFeaturedProducts,
    staleTime: 60_000,
  });

export const productQuery = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: () => fetchProduct(handle),
    staleTime: 60_000,
  });
