"use client";

import React from "react";
import { PiTrashFill } from "react-icons/pi";
import Image from "next/image";
import Link from "next/link";
import CartCounter from "@/app/components/ui/CartCounter";
import PriceDisplay from "@/app/components/ui/PriceDisplay";
import { Button } from "../ui/button";
import { CartItem, useCart } from "@/context/CartContext";

type ProductCardProps = {
  data: CartItem;
};

const ProductCard = ({ data }: ProductCardProps) => {
  const { setQuantity, removeItem } = useCart();
  const href = `/products/${data.id}`;

  return (
    <div className="flex items-start space-x-4">
      <Link
        href={href}
        className="bg-surface-warm rounded-lg w-full min-w-[100px] max-w-[100px] sm:max-w-[124px] aspect-square overflow-hidden"
      >
        <Image
          src={data.srcUrl}
          width={124}
          height={124}
          className="rounded-md w-full h-full object-cover hover:scale-110 transition-all duration-500"
          alt={data.name}
          priority
        />
      </Link>
      <div className="flex w-full self-stretch flex-col">
        <div className="flex items-center justify-between">
          <Link href={href} className="text-black font-bold text-base xl:text-xl">
            {data.name}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 md:h-9 md:w-9"
            aria-label={`Remove ${data.name}`}
            onClick={() => removeItem(data)}
          >
            <PiTrashFill className="text-xl md:text-2xl text-red-600" />
          </Button>
        </div>
        <div className="-mt-1">
          <span className="text-black text-xs md:text-sm mr-1">Size:</span>
          <span className="text-black/60 text-xs md:text-sm">{data.attributes[0]}</span>
        </div>
        <div className="mb-auto -mt-1.5">
          <span className="text-black text-xs md:text-sm mr-1">Color:</span>
          <span className="text-black/60 text-xs md:text-sm">{data.attributes[1]}</span>
        </div>
        <div className="flex items-center flex-wrap justify-between">
          <PriceDisplay
            price={data.price}
            originalPrice={data.originalPrice}
            discountPercent={data.discountPercent}
          />
          <CartCounter
            initialValue={data.quantity}
            onAdd={() => setQuantity(data, data.quantity + 1)}
            onRemove={() =>
              data.quantity === 1 ? removeItem(data) : setQuantity(data, data.quantity - 1)
            }
            isZeroDelete
            className="px-5 py-3 max-h-8 md:max-h-10 min-w-[105px] max-w-[105px] sm:max-w-32"
          />
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
