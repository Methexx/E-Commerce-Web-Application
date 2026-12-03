/**
 * Read-only catalogue calls to the Spring Boot API. These run in Server Components,
 * so every request skips the Next.js cache and always shows what is in the database.
 */
import { Product } from "@/app/types/product.types";
import { Review } from "@/app/types/review.types";
import { ProductPage, ShopQuery } from "@/lib/shopQuery";
import { API_URL } from "./api";

export type FilterOptions = {
  colors: { name: string; hex: string }[];
  sizes: string[];
};

async function getJson<T>(path: string): Promise<T | null> {
  // A stalled API fails after 10s instead of hanging; app/error.tsx then shows a friendly page.
  // (No try/catch here: Next.js uses a thrown signal from fetch to mark the page as dynamic.)
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for ${path}`);
  return (await response.json()) as T;
}

async function mustGet<T>(path: string): Promise<T> {
  const data = await getJson<T>(path);
  if (data === null) throw new Error(`Not found: ${path}`);
  return data;
}

type ApiPage = { items: Product[]; page: number; totalItems: number; totalPages: number };

/** Maps the shop's URL query to GET /products. The shop counts pages from 1, the API from 0. */
export async function getProducts(query: ShopQuery, limit: number): Promise<ProductPage> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.style) params.set("style", query.style);
  if (query.colors.length) params.set("colors", query.colors.join(","));
  if (query.sizes.length) params.set("sizes", query.sizes.join(","));
  params.set("minPrice", String(query.minPrice));
  params.set("maxPrice", String(query.maxPrice));
  if (query.onSale) params.set("onSale", "true");
  params.set("sort", query.sort);
  params.set("limit", String(limit));
  params.set("page", String(Math.max(query.page - 1, 0)));

  const result = await mustGet<ApiPage>(`/products?${params}`);
  return { ...result, page: result.page + 1 };
}

export const getProduct = (id: number) => getJson<Product>(`/products/${id}`);
export const getNewArrivals = () => mustGet<Product[]>("/products/new-arrivals");
export const getTopSelling = () => mustGet<Product[]>("/products/top-selling");
export const getCuratedProducts = () => mustGet<Product[]>("/products/curated");
export const getRelatedProducts = (id: number) => mustGet<Product[]>(`/products/${id}/related`);
export const getFilterOptions = () => mustGet<FilterOptions>("/products/filters");
export const getTestimonials = () => mustGet<Review[]>("/testimonials");
