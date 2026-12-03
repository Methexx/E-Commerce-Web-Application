"use client";

import BreadcrumbCart from "@/app/components/cart-page/BreadcrumbCart";
import ProductCard from "@/app/components/cart-page/ProductCard";
import { Button } from "@/app/components/ui/button";
import InputGroup from "@/app/components/ui/input-group";
import { cn } from "@/lib/utils";
import { integralCF } from "@/app/fonts";
import { formatMoney } from "@/lib/pricing";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { FaArrowRight } from "react-icons/fa6";
import { MdOutlineLocalOffer } from "react-icons/md";
import { TbBasketExclamation } from "react-icons/tb";
import React, { useState } from "react";
import Link from "next/link";

export default function CartPage() {
  const {
    items,
    subtotal,
    discount,
    discountPercent,
    discountSource,
    deliveryFee,
    total,
    applyPromo,
  } = useCart();
  const { user, openAuth } = useAuth();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  const onApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyPromo(code)) {
      setMessage("Invalid promo code.");
      return;
    }
    setMessage(
      user
        ? "Promo code applied. Offers do not stack, so you get the best one."
        : "Promo code applied.",
    );
  };

  return (
    <main className="pb-20">
      <div className="max-w-frame mx-auto px-4 xl:px-0">
        {items.length > 0 ? (
          <>
            <BreadcrumbCart />
            <h2
              className={cn([
                integralCF.className,
                "font-bold text-[32px] md:text-[40px] text-black uppercase mb-5 md:mb-6",
              ])}
            >
              your cart
            </h2>
            <div className="flex flex-col lg:flex-row space-y-5 lg:space-y-0 lg:space-x-5 items-start">
              <div className="w-full p-3.5 md:px-6 md:py-5 flex-col space-y-4 md:space-y-6 rounded-[20px] border border-black/10">
                {items.map((product, idx) => (
                  <React.Fragment key={`${product.id}-${product.attributes.join("-")}`}>
                    <ProductCard data={product} />
                    {items.length - 1 !== idx && <hr className="border-t-black/10" />}
                  </React.Fragment>
                ))}
              </div>
              <div className="w-full lg:max-w-[505px] p-5 md:px-6 flex-col space-y-4 md:space-y-6 rounded-[20px] border border-black/10">
                <h6 className="text-xl md:text-2xl font-bold text-black">Order Summary</h6>
                <div className="flex flex-col space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-text-muted">Subtotal</span>
                    <span className="md:text-xl font-bold">{formatMoney(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-text-muted">
                      Discount{discountPercent > 0 ? ` (-${discountPercent}%)` : ""}
                    </span>
                    <span className="md:text-xl font-bold text-discount">
                      -{formatMoney(discount)}
                    </span>
                  </div>
                  {discountSource === "welcome" && (
                    <p role="status" className="-mt-3 text-sm font-medium text-success">
                      Welcome offer applied: {discountPercent}% off your order
                    </p>
                  )}
                  {!user && (
                    <button
                      type="button"
                      onClick={() => openAuth("register")}
                      className="-mt-3 self-start text-sm text-black/70 underline hover:text-black"
                    >
                      Sign up to get 20% off your first order
                    </button>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-text-muted">Delivery Fee</span>
                    <span className="md:text-xl font-bold">{formatMoney(deliveryFee)}</span>
                  </div>
                  <hr className="border-t-black/10" />
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black">Total</span>
                    <span className="text-xl md:text-2xl font-bold">{formatMoney(total)}</span>
                  </div>
                </div>
                <form onSubmit={onApply} className="flex space-x-3">
                  <InputGroup className="bg-[#F0F0F0]">
                    <InputGroup.Text>
                      <MdOutlineLocalOffer className="text-black/40 text-2xl" />
                    </InputGroup.Text>
                    <InputGroup.Input
                      type="text"
                      name="code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      aria-label="Promo code"
                      placeholder="Add promo code"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="bg-transparent uppercase placeholder:normal-case placeholder:text-black/40"
                    />
                  </InputGroup>
                  <Button
                    type="submit"
                    className="bg-black rounded-full w-full max-w-[119px] h-[48px]"
                  >
                    Apply
                  </Button>
                </form>
                {message && (
                  <p role="status" className="text-sm text-black/60">
                    {message}
                  </p>
                )}
                <Button
                  type="button"
                  className="text-sm md:text-base font-medium bg-black rounded-full w-full py-4 h-[54px] md:h-[60px] group"
                  onClick={() => setMessage("Checkout is outside the scope of this task.")}
                >
                  Go to Checkout{" "}
                  <FaArrowRight className="text-xl ml-2 group-hover:translate-x-1 transition-all" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center flex-col text-gray-300 mt-32">
            <TbBasketExclamation strokeWidth={1} className="text-6xl" />
            <span className="block mb-4">Your shopping cart is empty.</span>
            <Button className="rounded-full w-24" asChild>
              <Link href="/shop">Shop</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
