"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { ShopQuery, SortValue, buildShopHref, sortOptions } from "@/lib/shopQuery";

const SortSelect = ({ query }: { query: ShopQuery }) => {
  const router = useRouter();

  return (
    <div className="flex items-center">
      Sort by:{" "}
      <Select
        value={query.sort}
        onValueChange={(sort) =>
          router.push(buildShopHref({ ...query, sort: sort as SortValue, page: 1 }))
        }
      >
        <SelectTrigger
          aria-label="Sort products"
          className="font-medium text-sm px-1.5 sm:text-base w-fit text-black bg-transparent shadow-none border-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sortOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SortSelect;
