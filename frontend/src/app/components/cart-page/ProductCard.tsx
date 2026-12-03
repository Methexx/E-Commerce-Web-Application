"use client";

import React from "react";
import { PiTrashFill } from "react-icons/pi";
import Image from "next/image";
import Link from "next/link";
import CartCounter from "@/app/components/ui/CartCounter";
import { formatMoney } from "@/lib/pricing";
import { Button } from "../ui/button";
import { CartItem, useCart } from "@/context/CartContext";

type ProductCardProps = {
  data: CartItem;
};

const ProductCard = ({ data }: ProductCardProps) => {
  const { setQuantity, removeItem } = useCart();
  const href = `/products/${data.id}`;

  return (
    <div className="flex items-start gap-4">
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
            className="h-5 w-5 md:h-6 md:w-6 hover:bg-transparent"
            aria-label={`Remove ${data.name}`}
            onClick={() => removeItem(data)}
          >
            <PiTrashFill className="text-xl md:text-[22px] text-discount" />
          </Button>
        </div>
        <div className="mt-0.5">
          <span className="text-black text-xs md:text-sm mr-1">Size:</span>
          <span className="text-black/60 text-xs md:text-sm">{data.attributes[0]}</span>
        </div>
        <div className="mb-auto">
          <span className="text-black text-xs md:text-sm mr-1">Color:</span>
          <span className="text-black/60 text-xs md:text-sm">{data.attributes[1]}</span>
        </div>
        <div className="flex items-center flex-wrap justify-between">
          <span className="font-bold text-black text-xl xl:text-2xl">
            {formatMoney(data.price)}
          </span>
          <CartCounter
            initialValue={data.quantity}
            onAdd={() => setQuantity(data, data.quantity + 1)}
            onRemove={() =>
              data.quantity === 1 ? removeItem(data) : setQuantity(data, data.quantity - 1)
            }
            isZeroDelete
            className="h-8 min-w-[105px] max-w-[105px] py-0 sm:h-11 sm:min-w-[126px] sm:max-w-[126px]"
          />
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
