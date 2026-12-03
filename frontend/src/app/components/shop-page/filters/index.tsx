"use client";

import React from "react";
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
import type { FilterOptions } from "@/services/products";

const categories = ["T-shirts", "Shorts", "Shirts", "Hoodie", "Jeans"];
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
  /** Colours and sizes come from the database. */
  options: FilterOptions;
  /** Called after "Apply Filter" so the mobile drawer can close. */
  onApplied?: () => void;
};

/**
 * The URL is the single source of truth: every change navigates straight away,
 * so the product list updates live without pressing "Apply Filter".
 */
const Filters = ({ query, options, onApplied }: FiltersProps) => {
  const router = useRouter();

  const update = (change: Partial<ShopQuery>) =>
    router.push(buildShopHref({ ...query, ...change, page: 1 }), { scroll: false });

  const clear = () => {
    router.push(buildShopHref({ search: query.search, sort: query.sort }), { scroll: false });
    onApplied?.();
  };

  return (
    <>
      <hr className="border-t-black/10" />
      <OptionList
        options={categories}
        value={query.category}
        onChange={(category) => update({ category })}
      />
      <hr className="border-t-black/10" />
      <Section id="filter-price" title="Price" overflow>
        <Slider
          key={`${query.minPrice}-${query.maxPrice}`}
          defaultValue={[query.minPrice, query.maxPrice]}
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={1}
          label="$"
          onValueCommit={(next) => update({ minPrice: next[0], maxPrice: next[1] })}
        />
        <div className="mb-3" />
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-colors" title="Colors">
        <div className="grid grid-cols-5 gap-2.5">
          {options.colors.map((color) => {
            const selected = query.colors.includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                aria-label={color.name}
                aria-pressed={selected}
                style={{ backgroundColor: color.hex }}
                className="rounded-full w-9 sm:w-[37px] h-9 sm:h-[37px] flex items-center justify-center border border-black/20"
                onClick={() => update({ colors: toggle(query.colors, color.name) })}
              >
                {selected && (
                  <IoMdCheckmark
                    className={cn(
                      "text-base",
                      color.name === "White" ? "text-black" : "text-white",
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-size" title="Size">
        <div className="flex items-center flex-wrap gap-1.5">
          {options.sizes.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={query.sizes.includes(size)}
              className={cn(
                "bg-surface-light flex items-center justify-center px-5 py-2.5 text-sm rounded-full max-h-[39px]",
                query.sizes.includes(size) ? "bg-black font-medium text-white" : "text-black/60",
              )}
              onClick={() => update({ sizes: toggle(query.sizes, size) })}
            >
              {size}
            </button>
          ))}
        </div>
      </Section>
      <hr className="border-t-black/10" />
      <Section id="filter-style" title="Dress Style">
        <OptionList options={styles} value={query.style} onChange={(style) => update({ style })} />
      </Section>
      <Button
        type="button"
        className="bg-black w-full rounded-full text-sm font-medium py-4 h-12"
        onClick={() => onApplied?.()}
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
