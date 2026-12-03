"use client";

import { Button } from "@/app/components/ui/button";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import React, { useState } from "react";

const TopBanner = () => {
  const [open, setOpen] = useState(true);
  const { openAuth } = useAuth();

  if (!open) return null;

  return (
    <div className="bg-black text-white text-center py-2 px-2 sm:px-4 xl:px-0">
      <div className="relative max-w-frame mx-auto">
        <p className="text-xs sm:text-sm">
          Sign up and get 20% off to your first order.{" "}
          <button
            type="button"
            onClick={() => openAuth("register")}
            className="underline font-medium"
          >
            Sign Up Now
          </button>
        </p>
        <Button
          variant="ghost"
          className="hover:bg-transparent absolute right-0 top-1/2 -translate-y-1/2 w-fit h-fit p-1 hidden sm:flex"
          size="icon"
          type="button"
          aria-label="Close banner"
          onClick={() => setOpen(false)}
        >
          <Image priority src="/icons/times.svg" height={13} width={13} alt="" />
        </Button>
      </div>
    </div>
  );
};

export default TopBanner;
