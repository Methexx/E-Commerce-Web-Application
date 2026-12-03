"use client";

import CartCounter from "@/app/components/ui/CartCounter";
import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/app/types/product.types";
import { useCart } from "@/context/CartContext";
import { MAX_QUANTITY } from "@/lib/pricing";
import ColorSelection, { colorsData } from "./ColorSelection";
import SizeSelection from "./SizeSelection";

const AddToCardSection = ({ data }: { data: Product }) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState<number>(1);
  const [color, setColor] = useState(colorsData[0]);
  const [size, setSize] = useState("Large");
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    addItem({
      id: data.id,
      name: data.title,
      srcUrl: data.srcUrl,
      price: data.price,
      originalPrice: data.originalPrice,
      discountPercent: data.discount.percentage,
      attributes: [size, color.name],
      quantity,
    });
    setAdded(true);
  };

  return (
    <>
      <hr className="h-[1px] border-t-black/10 mb-5" />
      <ColorSelection value={color} onChange={setColor} />
      <hr className="h-[1px] border-t-black/10 my-5" />
      <SizeSelection value={size} onChange={setSize} />
      <hr className="hidden md:block h-[1px] border-t-black/10 my-5" />
      <div className="fixed md:relative w-full bg-white border-t md:border-none border-black/5 bottom-0 left-0 p-4 md:p-0 z-10 flex items-center justify-between sm:justify-start md:justify-center">
        <CartCounter onAdd={setQuantity} onRemove={setQuantity} max={MAX_QUANTITY} />
        <button
          type="button"
          className="bg-black w-full ml-3 sm:ml-5 rounded-full h-11 md:h-[52px] text-sm sm:text-base text-white hover:bg-black/80 transition-all"
          onClick={onAdd}
        >
          Add to Cart
        </button>
      </div>
      {added && (
        <p role="status" className="text-sm text-black/60 mt-3">
          Added to cart.{" "}
          <Link href="/cart" className="text-black font-medium underline">
            View cart
          </Link>
        </p>
      )}
    </>
  );
};

export default AddToCardSection;
