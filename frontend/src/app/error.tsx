"use client";

import { integralCF } from "@/app/fonts";
import { cn } from "@/lib/utils";
import Link from "next/link";
import React, { useEffect } from "react";

/**
 * Shown inside the normal navbar and footer when a page cannot load its data,
 * usually because the API is down or unreachable, instead of a blank server error.
 */
export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="max-w-frame mx-auto px-4 xl:px-0 py-20 sm:py-28 text-center">
      <p className="text-sm font-medium tracking-[0.2em] uppercase text-black/40 mb-4">
        Store unavailable
      </p>
      <h1 className={cn([integralCF.className, "text-3xl sm:text-5xl mb-5"])}>BACK IN A MOMENT</h1>
      <p className="text-black/60 max-w-md mx-auto mb-10">
        We couldn&apos;t load the products just now. Please try again in a moment.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          type="button"
          onClick={reset}
          className="h-12 px-10 rounded-full bg-black text-white font-medium hover:bg-black/80 transition-colors"
        >
          Try again
        </button>
        <Link
          href="/cart"
          className="h-12 px-10 rounded-full border border-black/10 font-medium flex items-center justify-center hover:bg-black/5 transition-colors"
        >
          View cart
        </Link>
      </div>
    </main>
  );
}
