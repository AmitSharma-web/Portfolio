"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, useVelocity } from "motion/react";
import { toggleTheme, useTheme } from "@/lib/theme";

const TRAVEL = 28;

/**
 * Toggle Squash: a switch whose thumb stretches as it flies across and
 * snaps back round when it lands (the stretch comes from its own speed).
 * The thumb carries a sun that turns into a moon.
 */
export function ThemeToggle() {
  const dark = useTheme() === "dark";
  const reduce = useReducedMotion();
  const placed = useRef(false);

  const x = useMotionValue(0);
  const speed = useVelocity(x);
  const scaleX = useTransform(speed, [-320, 0, 320], [1.45, 1, 1.45]);
  const scaleY = useTransform(speed, [-320, 0, 320], [0.68, 1, 0.68]);

  useEffect(() => {
    const to = dark ? TRAVEL : 0;
    if (!placed.current || reduce) {
      placed.current = true;
      x.jump(to);
      return;
    }
    const run = animate(x, to, { type: "spring", stiffness: 420, damping: 24 });
    return () => run.stop();
  }, [dark, reduce, x]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      data-quiet
      onClick={(e) => {
        // from the middle of the switch, so keyboard use wipes from here too
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className="relative h-10 w-[66px] shrink-0 rounded-full border border-line bg-surface p-1 transition-[border-color,scale] duration-200 hover:border-fg/40 active:scale-95"
    >
      <motion.span
        style={{ x, scaleX, scaleY }}
        className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-fg text-bg"
      >
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          initial={false}
          animate={{ rotate: dark ? 40 : 90 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          aria-hidden
        >
          <mask id="moon-mask">
            <rect x="0" y="0" width="24" height="24" fill="white" />
            <motion.circle
              r="9"
              fill="black"
              initial={false}
              animate={{ cx: dark ? 17 : 30, cy: dark ? 6 : 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            />
          </mask>
          <motion.circle
            cx="12"
            cy="12"
            fill="currentColor"
            mask="url(#moon-mask)"
            initial={false}
            animate={{ r: dark ? 9 : 5 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          />
          <motion.g
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.5 : 1 }}
          >
            {/* rounded: Math.sin/cos can differ in the last digit between server and browser */}
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4;
              const at = (r: number, f: (n: number) => number) => (12 + f(a) * r).toFixed(2);
              return <line key={i} x1={at(8, Math.cos)} y1={at(8, Math.sin)} x2={at(10, Math.cos)} y2={at(10, Math.sin)} />;
            })}
          </motion.g>
        </motion.svg>
      </motion.span>
    </button>
  );
}
