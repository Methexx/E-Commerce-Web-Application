"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { integralCF } from "@/app/fonts";
import { Carousel, CarouselContent, CarouselItem } from "@/app/components/ui/carousel";
import ProductCard from "./ProductCard";
import { Product } from "@/app/types/product.types";
import Link from "next/link";

const EXTRA_COUNT = 8;

type ProductListSecProps = {
  title: string;
  data: Product[];
  viewAllLink?: string;
  /** When given, "View All" reveals more shuffled cards from this pool instead of linking away. */
  pool?: Product[];
};

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const pickExtra = (data: Product[], pool: Product[]) => {
  const shown = new Set(data.map((product) => product.id));
  const fresh = shuffle(pool.filter((product) => !shown.has(product.id)));
  const filler = shuffle(pool.filter((product) => shown.has(product.id)));
  return [...fresh, ...filler].slice(0, EXTRA_COUNT);
};

const buttonClass =
  "w-full inline-block sm:w-[218px] px-[54px] py-4 border rounded-full hover:bg-black hover:text-white text-black transition-all font-medium text-sm sm:text-base border-black/10";

const ProductListSec = ({ title, data, viewAllLink, pool }: ProductListSecProps) => {
  const [extra, setExtra] = useState<Product[] | null>(null);

  return (
    <section className="max-w-frame mx-auto text-center">
      <motion.h2
        initial={{ y: "100px", opacity: 0 }}
        whileInView={{ y: "0", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className={cn([integralCF.className, "text-[32px] md:text-5xl mb-8 md:mb-14 capitalize"])}
      >
        {title}
      </motion.h2>
      <motion.div
        initial={{ y: "100px", opacity: 0 }}
        whileInView={{ y: "0", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <Carousel
          opts={{
            align: "start",
          }}
          className="w-full mb-6 md:mb-9"
        >
          <CarouselContent className="mx-4 xl:mx-0 space-x-4 sm:space-x-5">
            {data.map((product) => (
              <CarouselItem key={product.id} className="w-full max-w-[198px] sm:max-w-[295px] pl-0">
                <ProductCard data={product} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {extra && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-6 sm:gap-y-9 px-4 xl:px-0 mb-6 md:mb-9 text-left"
          >
            {extra.map((product) => (
              <ProductCard key={product.id} data={product} />
            ))}
          </motion.div>
        )}
        {pool ? (
          <div className="w-full px-4 sm:px-0 text-center">
            <button
              type="button"
              className={buttonClass}
              onClick={() => setExtra(extra ? null : pickExtra(data, pool))}
            >
              {extra ? "Show Less" : "View All"}
            </button>
          </div>
        ) : (
          viewAllLink && (
            <div className="w-full px-4 sm:px-0 text-center">
              <Link href={viewAllLink} className={buttonClass}>
                View All
              </Link>
            </div>
          )
        )}
      </motion.div>
    </section>
  );
};

export default ProductListSec;
