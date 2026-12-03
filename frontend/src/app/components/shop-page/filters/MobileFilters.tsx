"use client";

import React, { useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/app/components/ui/drawer";
import { FiSliders } from "react-icons/fi";
import Filters from ".";
import { ShopQuery } from "@/lib/shopQuery";
import type { FilterOptions } from "@/services/products";

const MobileFilters = ({ query, options }: { query: ShopQuery; options: FilterOptions }) => {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label="Open filters"
          className="h-10 w-10 shrink-0 rounded-full bg-surface-light text-black p-1 lg:hidden"
        >
          <FiSliders className="text-base mx-auto" />
        </button>
      </DrawerTrigger>
      <DrawerContent className="max-h-[90%]">
        <DrawerHeader>
          <div className="flex items-center justify-between">
            <span className="font-bold text-black text-xl">Filters</span>
            <FiSliders className="text-2xl text-black/40" />
          </div>
          <DrawerTitle className="hidden">filters</DrawerTitle>
          <DrawerDescription className="hidden">filters</DrawerDescription>
        </DrawerHeader>
        <div className="max-h-[90%] overflow-y-auto w-full px-5 md:px-6 py-5 space-y-5 md:space-y-6">
          <Filters query={query} options={options} onApplied={() => setOpen(false)} />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileFilters;
