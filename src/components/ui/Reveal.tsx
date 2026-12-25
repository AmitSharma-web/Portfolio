"use client";

import { motion, type Variants } from "motion/react";
import { jiggle } from "./Jelly";

export const EASE = [0.76, 0, 0.24, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * Heading reveal: each character turns up from behind a mask in 3D,
 * coming into focus as it lands. Words never break mid-word.
 */
export function SplitReveal({
  text,
  className,
  delay = 0,
  stagger = 0.025,
  play,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** if given, animation is driven by this flag instead of scroll-into-view */
  play?: boolean;
}) {
  const char: Variants = {
    hidden: { y: "105%", rotateX: -80, opacity: 0 },
    show: (i: number) => ({
      y: "0%",
      rotateX: 0,
      opacity: 1,
      transition: { duration: 1.1, ease: EASE_OUT, delay: delay + i * stagger },
    }),
  };

  let n = 0;
  const words = text.split(" ");
  const trigger =
    play === undefined
      ? { whileInView: "show", viewport: { once: true, margin: "-8% 0px" } }
      : { animate: play ? "show" : "hidden" };

  return (
    <motion.span
      data-jelly
      className={`inline-block ${className ?? ""}`}
      initial="hidden"
      {...trigger}
      aria-label={text}
    >
      {words.map((w, wi) => (
        <span key={wi} aria-hidden className="inline-block whitespace-nowrap">
          {w.split("").map((c, ci) => (
            <span
              key={ci}
              className="-mx-[0.12em] -mt-[0.3em] inline-block overflow-hidden px-[0.12em] pb-[0.1em] pt-[0.3em] align-bottom [perspective:600px]"
            >
              <motion.span
                custom={n++}
                variants={char}
                className="inline-block origin-bottom"
              >
                <span className="jelly-char" onPointerEnter={jiggle}>
                  {c}
                </span>
              </motion.span>
            </span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  );
}

/** Block that eases up into place with a slight blur when it enters the viewport. */
export function FadeUp({
  children,
  delay = 0,
  className,
  y = 32,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1.1, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/** A hand-drawn underline that draws itself under a word. */
export function Scribble({
  children,
  delay = 0.4,
  play,
}: {
  children: React.ReactNode;
  delay?: number;
  play?: boolean;
}) {
  const trigger =
    play === undefined
      ? { whileInView: { pathLength: 1 }, viewport: { once: true } }
      : { animate: { pathLength: play ? 1 : 0 } };
  return (
    <span className="scribble">
      {children}
      <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden>
        <motion.path
          d="M2 14 C 40 4, 80 18, 120 9 S 180 6, 198 12"
          fill="none"
          stroke="var(--spark)"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          {...trigger}
          transition={{ duration: 1.2, ease: EASE_OUT, delay }}
        />
      </svg>
    </span>
  );
}

/** Small mono label used above every section, e.g. "01 / Work". */
export function Eyebrow({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <FadeUp className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
      <span className="text-accent">{index}</span>
      <span className="h-px w-8 bg-line" />
      <span>{children}</span>
    </FadeUp>
  );
}
