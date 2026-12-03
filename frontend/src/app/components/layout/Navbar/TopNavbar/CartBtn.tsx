"use client";

import { useCart } from "@/context/CartContext";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const CartBtn = () => {
  const { totalQuantities } = useCart();

  return (
    <Link href="/cart" className="tap-target relative mr-[14px] p-1" aria-label="Shopping cart">
      <Image
        priority
        src="/icons/cart.svg"
        height={100}
        width={100}
        alt=""
        className="max-w-[22px] max-h-[22px]"
      />
      {totalQuantities > 0 && (
        <span className="border bg-black text-white rounded-full w-fit-h-fit px-1 text-xs absolute -top-3 left-1/2 -translate-x-1/2">
          {totalQuantities}
        </span>
      )}
    </Link>
  );
};

export default CartBtn;
