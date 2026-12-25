"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

const PULL = { stiffness: 200, damping: 13, mass: 0.3 };

/**
 * Magnetic Button: the child leans toward the pointer and springs back.
 * The outer box never moves, so the pull is measured from a fixed centre
 * and doesn't chase itself. It also swells slightly as it's pulled.
 */
export function Magnetic({
  children,
  strength = 0.35,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const x = useSpring(useMotionValue(0), PULL);
  const y = useSpring(useMotionValue(0), PULL);
  const scale = useTransform(() => 1 + Math.min(Math.hypot(x.get(), y.get()) / 600, 0.06));

  return (
    <div
      className={`inline-block ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div style={{ x, y, scale }}>{children}</motion.div>
    </div>
  );
}
