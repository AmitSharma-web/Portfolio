"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";

const FULL = 5;
const KEY = "anshu-heart";
const EVENT = "heart:change";

const HEART =
  "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.5 4.5c2.3 0 4 1.2 5.5 3.3 1.5-2.1 3.2-3.3 5.5-3.3 3.8 0 5.6 3.9 4.1 7.3C19.5 16.4 12 21 12 21Z";
/** One wave repeats every 12 units, so sliding by 12 loops seamlessly. */
const WAVE = "M-12 0q3-1.6 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0V24H-12Z";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const read = () => {
  try {
    return Math.min(FULL, Math.max(0, Number(localStorage.getItem(KEY)) || 0));
  } catch {
    return 0;
  }
};
const write = (n: number) => {
  try {
    localStorage.setItem(KEY, String(n));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
};

/**
 * Liquid Heart: each tap pours in a bit more; the fifth fills it and it
 * splashes. Tapping a full heart empties it. The level is remembered in
 * this browser only: nothing is sent anywhere, so no count is shown.
 */
export function LiquidHeart({ className = "" }: { className?: string }) {
  const level = useSyncExternalStore(subscribe, read, () => 0);
  const [splash, setSplash] = useState(0);
  const clip = useId();
  const full = level === FULL;

  const tap = () => {
    const next = full ? 0 : level + 1;
    write(next);
    if (next === FULL) setSplash((n) => n + 1);
  };

  return (
    <div data-quiet className={`flex items-center gap-4 ${className}`}>
      <motion.button
        type="button"
        onClick={tap}
        whileTap={{ scaleX: 1.15, scaleY: 0.82 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
        aria-label={full ? "Empty the heart" : "Fill the heart a little"}
        className="relative h-16 w-16 shrink-0"
      >
        <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden>
          <clipPath id={clip}>
            <path d={HEART} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            {/* the surface sits below the heart at 0 and above it at FULL */}
            <motion.g
              initial={false}
              animate={{ y: 23 - (level / FULL) * 21 }}
              transition={{ type: "spring", stiffness: 60, damping: 9 }}
            >
              <path d={WAVE} fill="var(--spark)" opacity="0.45" className="liquid-wave liquid-wave-back" />
              <path d={WAVE} fill="var(--spark)" className="liquid-wave" />
            </motion.g>
          </g>
          <path d={HEART} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" opacity="0.6" />
        </svg>

        {/* droplets, replayed each time it fills */}
        {splash > 0 && (
          <span key={splash} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-spark"
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: Math.cos(a) * 46, y: Math.sin(a) * 46, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              );
            })}
          </span>
        )}
      </motion.button>

      <p className="max-w-[15rem] text-sm" aria-live="polite">
        <span className="opacity-80">
          {full ? "Full to the brim. Thank you!" : level > 0 ? "Keep pouring…" : "Liked the site? Fill the heart."}
        </span>
      </p>
    </div>
  );
}
