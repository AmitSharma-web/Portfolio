"use client";

import { useRef, useState } from "react";
import { animate, motion, useMotionValue, type AnimationPlaybackControls } from "motion/react";

const HOLD_SECONDS = 1.1;

/**
 * Hold to Confirm: the button fills while pressed and only acts once full.
 * Letting go early drains it. Works with a held Space or Enter key too, and
 * a screen reader's "activate" (a click with no press) confirms directly.
 */
export function HoldButton({
  label,
  holdingLabel,
  doneLabel,
  onConfirm,
  className = "",
}: {
  label: string;
  holdingLabel: string;
  doneLabel: string;
  onConfirm: () => void;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "holding" | "done">("idle");
  const progress = useMotionValue(0);
  const running = useRef<AnimationPlaybackControls | null>(null);

  const confirm = () => {
    setPhase("done");
    onConfirm();
  };

  const press = () => {
    if (phase !== "idle") return;
    setPhase("holding");
    running.current?.stop();
    running.current = animate(progress, 1, {
      duration: HOLD_SECONDS * (1 - progress.get()),
      ease: "linear",
      onComplete: confirm,
    });
  };

  const release = () => {
    if (phase !== "holding") return;
    setPhase("idle");
    running.current?.stop();
    running.current = animate(progress, 0, { duration: 0.35, ease: "easeOut" });
  };

  const isPressKey = (e: React.KeyboardEvent) => e.key === " " || e.key === "Enter";

  return (
    <motion.button
      type="button"
      data-quiet
      animate={{ scale: phase === "holding" ? 0.95 : 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 16 }}
      onPointerDown={(e) => e.button === 0 && press()}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isPressKey(e)) return;
        e.preventDefault();
        if (!e.repeat) press();
      }}
      onKeyUp={(e) => {
        if (!isPressKey(e)) return;
        e.preventDefault();
        release();
      }}
      onClick={(e) => {
        if (e.detail === 0 && phase === "idle") confirm();
      }}
      className={`relative h-14 touch-manipulation select-none overflow-hidden rounded-full border border-current/25 px-7 ${className}`}
    >
      <motion.span aria-hidden className="absolute inset-0 origin-left bg-spark" style={{ scaleX: progress }} />
      <span className="relative">{phase === "idle" ? label : phase === "holding" ? holdingLabel : doneLabel}</span>
    </motion.button>
  );
}
