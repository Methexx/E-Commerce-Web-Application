import CountUp from "@/app/components/ui/CountUp";
import { Separator } from "@/app/components/ui/separator";
import { cn } from "@/lib/utils";
import { integralCF } from "@/app/fonts";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import * as motion from "framer-motion/client";

const Header = () => {
  return (
    <header className="sample-hero bg-[#F2F0F1] pt-10 md:pt-24 overflow-hidden">
      <div className="hero-frame relative md:max-w-frame mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
        {/* Desktop photo, pinned to the content frame so it sits the same on every screen width. */}
        <Image
          priority
          src="/images/hero.png"
          width={2160}
          height={995}
          sizes="(min-width: 1024px) 2600px, 1px"
          alt=""
          className="hero-photo hidden lg:block"
        />
        <section className="hero-copy relative z-10 max-w-frame px-4">
          <motion.h2
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={cn([
              integralCF.className,
              "hero-title font-bold text-4xl lg:text-[64px] lg:leading-[64px] mb-5 lg:mb-8",
            ])}
          >
            FIND CLOTHES THAT MATCHES YOUR STYLE
          </motion.h2>
          <motion.p
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="hero-text text-black/60 text-sm lg:text-base mb-6 lg:mb-8 max-w-[545px]"
          >
            Browse through our diverse range of meticulously crafted garments, designed to bring out
            your individuality and cater to your sense of style.
          </motion.p>
          <motion.div
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <Link
              href="/shop"
              className="hero-shop-link w-full md:w-52 mb-5 md:mb-12 inline-block text-center bg-black hover:bg-black/80 transition-all text-white px-14 py-4 rounded-full hover:animate-pulse"
            >
              Shop Now
            </Link>
          </motion.div>
          <motion.div
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="hero-stats flex md:h-full md:max-h-11 lg:max-h-[52px] xl:max-h-[68px] items-center justify-center md:justify-start flex-wrap sm:flex-nowrap md:space-x-3 lg:space-x-6 xl:space-x-8 md:mb-[116px]"
          >
            <div className="flex flex-col">
              <span className="font-bold text-2xl md:text-xl lg:text-3xl xl:text-[40px] xl:mb-2">
                <CountUp
                  from={0}
                  to={200}
                  suffix="+"
                  mode="count"
                  easing="easeOut"
                  format="standard"
                  separator=","
                  direction="up"
                  duration={2.5}
                  delay={0}
                  trigger="mount"
                  replayOnHover
                  className="count-up-text"
                />
              </span>
              <span className="text-xs xl:text-base text-black/60 text-nowrap">
                International Brands
              </span>
            </div>
            <Separator className="ml-6 md:ml-0 h-12 md:h-full bg-black/10" orientation="vertical" />
            <div className="flex flex-col ml-6 md:ml-0">
              <span className="font-bold text-2xl md:text-xl lg:text-3xl xl:text-[40px] xl:mb-2">
                <CountUp
                  from={0}
                  to={2000}
                  suffix="+"
                  mode="count"
                  easing="easeOut"
                  format="standard"
                  separator=","
                  direction="up"
                  duration={2.5}
                  delay={0}
                  trigger="mount"
                  replayOnHover
                  className="count-up-text"
                />
              </span>
              <span className="text-xs xl:text-base text-black/60 text-nowrap">
                High-Quality Products
              </span>
            </div>
            <Separator
              className="hidden sm:block sm:h-12 md:h-full ml-6 md:ml-0 bg-black/10"
              orientation="vertical"
            />
            <div className="flex flex-col w-full text-center sm:w-auto sm:text-left mt-3 sm:mt-0 sm:ml-6 md:ml-0">
              <span className="font-bold text-2xl md:text-xl lg:text-3xl xl:text-[40px] xl:mb-2">
                <CountUp
                  from={0}
                  to={30000}
                  suffix="+"
                  mode="count"
                  easing="easeOut"
                  format="standard"
                  separator=","
                  direction="up"
                  duration={2.5}
                  delay={0}
                  trigger="mount"
                  replayOnHover
                  className="count-up-text"
                />
              </span>
              <span className="text-xs xl:text-base text-black/60 text-nowrap">
                Happy Customers
              </span>
            </div>
          </motion.div>
        </section>
        <section className="sample-hero-image relative md:px-4 min-h-[448px] md:min-h-[428px]">
          <Image
            priority
            src="/icons/big-star.svg"
            height={104}
            width={104}
            alt=""
            className="sample-hero-star sample-hero-star-large"
          />
          <Image
            priority
            src="/icons/small-star.svg"
            height={56}
            width={56}
            alt=""
            className="sample-hero-star sample-hero-star-small"
          />
        </section>
      </div>
    </header>
  );
};

export default Header;
