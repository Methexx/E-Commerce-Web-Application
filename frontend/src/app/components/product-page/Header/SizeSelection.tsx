"use client";

import { cn } from "@/lib/utils";
import React from "react";

export const sizesData = ["Small", "Medium", "Large", "X-Large"];

type SizeSelectionProps = {
  value: string;
  onChange: (size: string) => void;
};

const SizeSelection = ({ value, onChange }: SizeSelectionProps) => {
  return (
    <div className="flex flex-col">
      <span className="text-sm sm:text-base text-black/60 mb-4">Choose Size</span>
      <div className="flex items-center flex-wrap lg:space-x-3">
        {sizesData.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={value === size}
            className={cn([
              "bg-[#F0F0F0] flex items-center justify-center px-5 lg:px-6 py-2.5 lg:py-3 text-sm lg:text-base rounded-full m-1 lg:m-0 max-h-[46px]",
              value === size && "bg-black font-medium text-white",
            ])}
            onClick={() => onChange(size)}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SizeSelection;
