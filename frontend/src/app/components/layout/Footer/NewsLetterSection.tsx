"use client";

import { Button } from "@/app/components/ui/button";
import InputGroup from "@/app/components/ui/input-group";
import { cn } from "@/lib/utils";
import { integralCF } from "@/app/fonts";
import Image from "next/image";
import React, { useState } from "react";

const NewsLetterSection = () => {
  const [message, setMessage] = useState("");

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Replaced by POST /api/newsletter when the backend is connected.
    setMessage("Thanks for subscribing!");
    e.currentTarget.reset();
  };

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 py-9 md:py-11 px-6 md:px-16 max-w-frame mx-auto bg-black rounded-[20px]">
      <p
        className={cn([
          integralCF.className,
          "font-bold text-[32px] md:text-[40px] text-white mb-9 md:mb-0",
        ])}
      >
        STAY UP TO DATE ABOUT OUR LATEST OFFERS
      </p>
      <div className="flex items-center">
        <form onSubmit={onSubmit} className="flex flex-col w-full max-w-[349px] mx-auto">
          <InputGroup className="flex bg-white mb-[14px]">
            <InputGroup.Text>
              <Image
                priority
                src="/icons/envelope.svg"
                height={20}
                width={20}
                alt=""
                className="min-w-5 min-h-5"
              />
            </InputGroup.Text>
            <InputGroup.Input
              type="email"
              name="email"
              required
              aria-label="Email address"
              placeholder="Enter your email address"
              className="bg-transparent placeholder:text-black/40 placeholder:text-sm sm:placeholder:text-base"
            />
          </InputGroup>
          <Button
            variant="secondary"
            className="text-sm sm:text-base font-medium bg-white h-12 rounded-full px-4 py-3"
            type="submit"
          >
            Subscribe to Newsletter
          </Button>
          {message && (
            <p role="status" className="text-white text-sm mt-3 text-center">
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default NewsLetterSection;
