"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { promoCodes } from "@/data/promoCodes";
import { DELIVERY_FEE, MAX_QUANTITY, roundMoney } from "@/lib/pricing";

export type CartItem = {
  id: number;
  name: string;
  srcUrl: string;
  /** Unit price the customer pays. */
  price: number;
  originalPrice?: number;
  discountPercent: number;
  /** [size, color] */
  attributes: [string, string];
  quantity: number;
};

type CartKey = Pick<CartItem, "id" | "attributes">;

type CartContextValue = {
  items: CartItem[];
  totalQuantities: number;
  promoCode: string | null;
  promoPercent: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  addItem: (item: CartItem) => void;
  setQuantity: (key: CartKey, quantity: number) => void;
  removeItem: (key: CartKey) => void;
  applyPromo: (code: string) => boolean;
};

const STORAGE_KEY = "shopco-cart";

const CartContext = createContext<CartContextValue | null>(null);

const sameLine = (a: CartKey, b: CartKey) =>
  a.id === b.id && a.attributes[0] === b.attributes[0] && a.attributes[1] === b.attributes[1];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved && Array.isArray(saved.items)) {
          setItems(saved.items);
          setPromoCode(typeof saved.promoCode === "string" ? saved.promoCode : null);
        }
      } catch {
        // Ignore unreadable saved carts.
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, promoCode }));
    } catch {
      // Storage can be unavailable (private mode); the cart then lives in memory only.
    }
  }, [items, promoCode, hydrated]);

  const addItem = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find((line) => sameLine(line, item));
      if (!existing)
        return [...current, { ...item, quantity: Math.min(item.quantity, MAX_QUANTITY) }];
      return current.map((line) =>
        line === existing
          ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + item.quantity) }
          : line,
      );
    });
  }, []);

  const setQuantity = useCallback((key: CartKey, quantity: number) => {
    setItems((current) =>
      current.map((line) =>
        sameLine(line, key)
          ? { ...line, quantity: Math.max(1, Math.min(MAX_QUANTITY, quantity)) }
          : line,
      ),
    );
  }, []);

  const removeItem = useCallback((key: CartKey) => {
    setItems((current) => current.filter((line) => !sameLine(line, key)));
  }, []);

  const applyPromo = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!(normalized in promoCodes)) return false;
    setPromoCode(normalized);
    return true;
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = roundMoney(items.reduce((sum, line) => sum + line.price * line.quantity, 0));
    const promoPercent = promoCode ? (promoCodes[promoCode] ?? 0) : 0;
    const discount = roundMoney((subtotal * promoPercent) / 100);
    const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
    return {
      items,
      totalQuantities: items.reduce((sum, line) => sum + line.quantity, 0),
      promoCode,
      promoPercent,
      subtotal,
      discount,
      deliveryFee,
      total: roundMoney(subtotal - discount + deliveryFee),
      addItem,
      setQuantity,
      removeItem,
      applyPromo,
    };
  }, [items, promoCode, addItem, setQuantity, removeItem, applyPromo]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
