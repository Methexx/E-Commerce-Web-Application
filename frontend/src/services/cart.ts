import { apiFetch } from "./api";

/** The cart as the Spring Boot API prices it (Docs/API.md). */
export type ApiCartLine = {
  id: number;
  productId: number;
  name: string;
  srcUrl?: string;
  price: number;
  originalPrice?: number;
  discountPercent: number;
  size: string;
  color: string;
  quantity: number;
  lineTotal: number;
};

export type ApiCart = {
  id?: string;
  items: ApiCartLine[];
  totalQuantities: number;
  promoCode?: string;
  promoPercent: number;
  discountPercent: number;
  discountSource?: "welcome" | "promo";
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
};

export const getCart = () => apiFetch<ApiCart>("/carts/current");

export const addToCart = (item: {
  productId: number;
  size: string;
  color: string;
  quantity: number;
}) => apiFetch<ApiCart>("/carts/current/items", { method: "POST", body: item });

export const updateQuantity = (lineId: number, quantity: number) =>
  apiFetch<ApiCart>(`/carts/current/items/${lineId}`, { method: "PATCH", body: { quantity } });

export const removeFromCart = (lineId: number) =>
  apiFetch<ApiCart>(`/carts/current/items/${lineId}`, { method: "DELETE" });

export const applyPromoCode = (code: string) =>
  apiFetch<ApiCart>("/carts/current/promo-code", { method: "POST", body: { code } });
