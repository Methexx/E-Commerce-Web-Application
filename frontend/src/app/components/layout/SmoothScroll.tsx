"use client";

import "lenis/dist/lenis.css";
import { ReactLenis } from "lenis/react";
import React, { useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * Smooth wheel scrolling for the whole page (Lenis). Visitors who ask for reduced motion keep native
 * scrolling. Scrollable overlays opt out with `data-lenis-prevent`.
 */
const SmoothScroll = ({ children }: { children: React.ReactNode }) => {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );

  return (
    <>
      {!reducedMotion && (
        <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, anchors: true }} />
      )}
      {children}
    </>
  );
};

export default SmoothScroll;
