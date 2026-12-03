import { allProducts } from "@/data/products";
import { getColors, getSizes } from "@/data/variants";
import { Product } from "@/app/types/product.types";

export const PAGE_SIZE = 9;
export const PRICE_MIN = 0;
export const PRICE_MAX = 300;

export const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

export type ShopQuery = {
  search: string;
  category: string;
  style: string;
  colors: string[];
  sizes: string[];
  minPrice: number;
  maxPrice: number;
  onSale: boolean;
  sort: SortValue;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const list = (value: string | string[] | undefined) =>
  (first(value) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
const number = (value: string | string[] | undefined, fallback: number) => {
  const parsed = Number(first(value));
  return first(value) !== undefined && Number.isFinite(parsed) ? parsed : fallback;
};

export function parseShopQuery(params: RawParams): ShopQuery {
  const sort = first(params.sort);
  return {
    search: first(params.search)?.trim() ?? "",
    category: first(params.category) ?? "",
    style: first(params.style) ?? "",
    colors: list(params.colors),
    sizes: list(params.sizes),
    minPrice: number(params.minPrice, PRICE_MIN),
    maxPrice: number(params.maxPrice, PRICE_MAX),
    onSale: first(params.onSale) === "true",
    sort: sortOptions.some((option) => option.value === sort) ? (sort as SortValue) : "popular",
    page: Math.max(1, Math.floor(number(params.page, 1))),
  };
}

/** Builds a /shop URL that only contains non-default values. */
export function buildShopHref(query: Partial<ShopQuery>): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.style) params.set("style", query.style);
  if (query.colors?.length) params.set("colors", query.colors.join(","));
  if (query.sizes?.length) params.set("sizes", query.sizes.join(","));
  if (query.minPrice !== undefined && query.minPrice > PRICE_MIN)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined && query.maxPrice < PRICE_MAX)
    params.set("maxPrice", String(query.maxPrice));
  if (query.onSale) params.set("onSale", "true");
  if (query.sort && query.sort !== "popular") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const text = params.toString();
  return text ? `/shop?${text}` : "/shop";
}

export type ProductPage = {
  items: Product[];
  page: number;
  totalItems: number;
  totalPages: number;
};

const sorters: Record<SortValue, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.rating - a.rating || a.id - b.id,
  newest: (a, b) => b.id - a.id,
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
};

/** Mock of GET /api/products until the backend is connected. */
export function queryProducts(query: ShopQuery): ProductPage {
  const search = query.search.toLowerCase();
  const matches = allProducts
    .filter(
      (p) =>
        (!search || p.title.toLowerCase().includes(search)) &&
        (!query.category || p.category === query.category) &&
        (!query.style || p.style === query.style) &&
        (!query.onSale || p.discount.percentage > 0) &&
        p.price >= query.minPrice &&
        p.price <= query.maxPrice &&
        (query.colors.length === 0 || getColors(p.id).some((c) => query.colors.includes(c.name))) &&
        (query.sizes.length === 0 || getSizes(p.id).some((s) => query.sizes.includes(s))),
    )
    .sort(sorters[query.sort]);

  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  return {
    items: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    totalItems: matches.length,
    totalPages,
  };
}
