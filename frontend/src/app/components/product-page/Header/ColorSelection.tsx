"use client";

import { cn } from "@/lib/utils";
import React from "react";
import { IoMdCheckmark } from "react-icons/io";

export type Color = {
  name: string;
  code: string;
};

export const colorsData: Color[] = [
  { name: "Brown", code: "bg-[#4F4631]" },
  { name: "Green", code: "bg-[#314F4A]" },
  { name: "Blue", code: "bg-[#31344F]" },
];

type ColorSelectionProps = {
  value: Color;
  onChange: (color: Color) => void;
};

const ColorSelection = ({ value, onChange }: ColorSelectionProps) => {
  return (
    <div className="flex flex-col">
      <span className="text-sm sm:text-base text-black/60 mb-4">Select Colors</span>
      <div className="flex items-center flex-wrap space-x-3 sm:space-x-4">
        {colorsData.map((color) => (
          <button
            key={color.name}
            type="button"
            aria-label={color.name}
            aria-pressed={value.name === color.name}
            className={cn([
              color.code,
              "rounded-full w-9 sm:w-10 h-9 sm:h-10 flex items-center justify-center",
            ])}
            onClick={() => onChange(color)}
          >
            {value.name === color.name && <IoMdCheckmark className="text-base text-white" />}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ColorSelection;
