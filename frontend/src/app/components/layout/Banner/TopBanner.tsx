"use client";

import { Button } from "@/app/components/ui/button";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { WELCOME_PERCENT } from "@/lib/pricing";
import React, { useState } from "react";

const TopBanner = () => {
  const [open, setOpen] = useState(true);
  const { user, ready, openAuth } = useAuth();

  if (!open) return null;

  const firstName = user?.name.trim().split(" ")[0];

  return (
    <div className="top-banner relative z-30 overflow-hidden bg-black text-white text-center py-2 px-2 sm:px-4 xl:px-0">
      <div className="relative max-w-frame mx-auto px-8 sm:px-0">
        {!ready ? (
          // Keep the banner height while the session is checked, so it does not flash the wrong message.
          <p className="invisible text-xs sm:text-sm">Loading</p>
        ) : user ? (
          <p className="text-xs sm:text-sm">
            Welcome back, <span className="font-medium">{firstName}</span>! Your {WELCOME_PERCENT}%
            welcome discount is applied to your cart.
          </p>
        ) : (
          <p className="text-xs sm:text-sm">
            Sign up and get {WELCOME_PERCENT}% off to your first order.{" "}
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="cursor-pointer underline font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-sm"
            >
              Sign Up Now
            </button>
          </p>
        )}
        <Button
          variant="ghost"
          className="tap-target hover:bg-transparent absolute right-0 top-1/2 -translate-y-1/2 w-fit h-fit p-1 flex"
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
