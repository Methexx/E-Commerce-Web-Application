"use client";

import { animate, useInView } from "motion/react";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

type CountUpProps = {
  from: number;
  to: number;
  mode?: "count";
  easing?: "linear" | "easeIn" | "easeOut" | "easeInOut";
  format?: "standard" | "raw";
  separator?: string;
  prefix?: string;
  suffix?: string;
  direction?: "up" | "down";
  duration?: number;
  delay?: number;
  trigger?: "view" | "mount";
  replayOnHover?: boolean;
  className?: string;
  style?: CSSProperties;
};

const CountUp = ({
  from,
  to,
  mode = "count",
  easing = "easeOut",
  format = "standard",
  separator = ",",
  prefix = "",
  suffix = "",
  direction = "up",
  duration = 1,
  delay = 0,
  trigger = "view",
  replayOnHover = false,
  className,
  style,
}: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const controlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const inView = useInView(ref, { once: trigger === "view" });
  const startValue = direction === "up" ? from : to;
  const endValue = direction === "up" ? to : from;
  const [value, setValue] = useState(startValue);

  const runAnimation = useCallback(() => {
    controlsRef.current?.stop();
    controlsRef.current = animate(startValue, endValue, {
      duration,
      delay,
      ease: easing,
      onUpdate: setValue,
    });
  }, [delay, duration, easing, endValue, startValue]);

  useEffect(() => {
    if (trigger === "view" && !inView) return;

    runAnimation();
    return () => controlsRef.current?.stop();
  }, [inView, runAnimation, trigger]);

  const replayAnimation = () => {
    setValue(startValue);
    runAnimation();
  };

  const formattedValue =
    format === "standard"
      ? new Intl.NumberFormat("en-US", {
          maximumFractionDigits: 0,
          useGrouping: Boolean(separator),
        })
          .format(Math.round(value))
          .replace(/,/g, separator)
      : String(Math.round(value));

  return (
    <span
      ref={ref}
      className={className}
      style={style}
      onMouseEnter={replayOnHover ? replayAnimation : undefined}
    >
      {mode === "count" ? `${prefix}${formattedValue}${suffix}` : null}
    </span>
  );
};

export default CountUp;
