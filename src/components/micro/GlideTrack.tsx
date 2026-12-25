"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useVelocity,
} from "motion/react";

/**
 * Tab Pill Glide: one pill slides between tabs instead of each tab
 * lighting up on its own. It flattens slightly while it travels.
 *
 * Mark every tab inside with `data-glide`; `index` picks the one the pill
 * sits under, and -1 fades the pill out.
 */
export function GlideTrack({
  index,
  className = "",
  pillClassName = "bg-fg",
  children,
}: {
  index: number;
  className?: string;
  pillClassName?: string;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const width = useMotionValue(0);
  const opacity = useMotionValue(0);
  const scaleY = useTransform(useVelocity(x), [-2400, 0, 2400], [0.78, 1, 0.78]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;

    const place = (glide: boolean) => {
      const tab = el.querySelectorAll<HTMLElement>("[data-glide]")[index];
      if (!tab || !tab.offsetWidth) {
        animate(opacity, 0, { duration: 0.2 });
        return;
      }
      // appearing from nothing: fade in on the spot rather than flying in
      if (!glide || reduce || opacity.get() < 0.01) {
        x.jump(tab.offsetLeft);
        width.jump(tab.offsetWidth);
      } else {
        const spring = { type: "spring", stiffness: 420, damping: 34 } as const;
        animate(x, tab.offsetLeft, spring);
        animate(width, tab.offsetWidth, spring);
      }
      animate(opacity, 1, { duration: 0.2 });
    };

    place(true);
    // observers fire once on observe(); only later calls are real resizes
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) first = false;
      else place(false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [index, reduce, x, width, opacity]);

  return (
    <div ref={track} className={`relative flex items-center ${className}`}>
      <motion.span
        aria-hidden
        className={`pointer-events-none absolute inset-y-1 left-0 rounded-full ${pillClassName}`}
        style={{ x, width, opacity, scaleY }}
      />
      {children}
    </div>
  );
}
