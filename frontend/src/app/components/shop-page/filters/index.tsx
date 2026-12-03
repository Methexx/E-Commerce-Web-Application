"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { IoMdCheckmark } from "react-icons/io";
import { MdKeyboardArrowRight } from "react-icons/md";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import { Button } from "@/app/components/ui/button";
import { Slider } from "@/app/components/ui/slider";
import { cn } from "@/lib/utils";
import { PRICE_MAX, PRICE_MIN, ShopQuery, buildShopHref } from "@/lib/shopQuery";
import { colorPalette, sizeOptions } from "@/data/variants";

const categories = ["T-shirts", "Shirts", "Shorts", "Jeans"];
const styles = ["Casual", "Formal", "Party", "Gym"];

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const Section = ({
  id,
  title,
  children,
  overflow = false,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  overflow?: boolean;
}) => (
  <Accordion type="single" collapsible defaultValue={id}>
    <AccordionItem value={id} className="border-none">
      <AccordionTrigger className="text-black font-bold text-xl hover:no-underline p-0 py-0.5">
        {title}
      </AccordionTrigger>
      <AccordionContent
        className="pt-4 pb-0"
        contentClassName={overflow ? "overflow-visible" : undefined}
      >
        {children}
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

const OptionList = ({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (next: string) => void;
}) => (
  <div className="flex flex-col text-black/60 space-y-0.5">
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        onClick={() => onChange(value === option ? "" : option)}
        className={cn(
          "flex items-center justify-between py-2 text-left",
          value === option && "text-black font-medium",
        )}
      >
        {option} <MdKeyboardArrowRight />
      </button>
    ))}
  </div>
);

type FiltersProps = {
  query: ShopQuery;
  onApplied?: () => void;
};

const Filters = ({ query, onApplied }: FiltersProps) => {
  const router = useRouter();
  const [category, setCategory] = useState(query.category);
  const [style, setStyle] = useState(query.style);
  const [colors, setColors] = useState(query.colors);
  const [sizes, setSizes] = useState(query.sizes);
  const [price, setPrice] = useState<[number, number]>([query.minPrice, query.maxPrice]);

  const apply = () => {
    router.push(
      buildShopHref({
        ...query,
        category,
        style,
        colors,
        sizes,
        minPrice: price[0],
        maxPrice: price[1],
        page: 1,
      }),
    );
    onApplied?.();
  };

  const clear = () => {
    setCategory("");
    setStyle("");
    setColors([]);
    setSizes([]);
    setPrice([PRICE_MIN, PRICE_MAX]);
    router.push(buildShopHref({ search: query.search, sort: query.sort }));
    onApplied?.();
  };

  return (
    <>
      <hr className="border-t-black/10" />
      <OptionList options={categories} value={category} onChange={setCategory} />
      <hr className="border-t-black/10" />
      <Section id="filter-price" title="Price" overflow>
        <Slider
          defaultValue={price}
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={1}
          label="$"
          onValueChange={(next) => setPrice([next[0], next[1]])}
        />
        <div className="mb-3" />
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-colors" title="Colors">
        <div className="flex space-2.5 flex-wrap md:grid grid-cols-5 gap-2.5">
          {colorPalette.map((color) => (
            <button
              key={color.name}
              type="button"
              aria-label={color.name}
              aria-pressed={colors.includes(color.name)}
              style={{ backgroundColor: color.hex }}
              className="rounded-full w-9 sm:w-10 h-9 sm:h-10 flex items-center justify-center border border-black/20"
              onClick={() => setColors(toggle(colors, color.name))}
            >
              {colors.includes(color.name) && (
                <IoMdCheckmark
                  className={cn("text-base", color.name === "White" ? "text-black" : "text-white")}
                />
              )}
            </button>
          ))}
        </div>
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-size" title="Size">
        <div className="flex items-center flex-wrap">
          {sizeOptions.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={sizes.includes(size)}
              className={cn(
                "bg-surface-light m-1 flex items-center justify-center px-5 py-2.5 text-sm rounded-full max-h-[39px]",
                sizes.includes(size) ? "bg-black font-medium text-white" : "text-black/60",
              )}
              onClick={() => setSizes(toggle(sizes, size))}
            >
              {size}
            </button>
          ))}
        </div>
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-style" title="Dress Style">
        <OptionList options={styles} value={style} onChange={setStyle} />
      </Section>
      <Button
        type="button"
        className="bg-black w-full rounded-full text-sm font-medium py-4 h-12"
        onClick={apply}
      >
        Apply Filter
      </Button>
      <button
        type="button"
        onClick={clear}
        className="w-full text-sm text-black/60 underline text-center"
      >
        Clear all filters
      </button>
    </>
  );
};

export default Filters;
