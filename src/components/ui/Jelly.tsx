"use client";

import { useRef } from "react";
import { SkeletonImage } from "@/components/micro/SkeletonImage";
import {
  motion,
  useAnimate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

/* ─────────────────────────────────────────────────────────────
   Jelly letters: hover a letter and it squashes and stretches,
   and the wobble ripples out to its neighbours.
   ───────────────────────────────────────────────────────────── */

function play(el: Element, cls: "is-jiggling" | "is-rippling") {
  if (el.classList.contains("is-jiggling") || el.classList.contains("is-rippling")) return;
  el.classList.add(cls);
  el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
}

/** Pointer handler for any `.jelly-char` inside a `[data-jelly]` group. */
export function jiggle(e: React.PointerEvent<HTMLElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  play(el, "is-jiggling");
  const group = el.closest("[data-jelly]");
  if (!group) return;
  const chars = Array.from(group.querySelectorAll(".jelly-char"));
  const i = chars.indexOf(el);
  [1, 2].forEach((d) => {
    setTimeout(() => {
      if (chars[i - d]) play(chars[i - d], "is-rippling");
      if (chars[i + d]) play(chars[i + d], "is-rippling");
    }, d * 70);
  });
}

/** Plain text whose letters are jelly (use where SplitReveal isn't needed). */
export function JellyText({ text, className }: { text: string; className?: string }) {
  return (
    <span data-jelly className={className} aria-label={text}>
      {text.split("").map((c, i) => (
        <span key={i} aria-hidden className="jelly-char" onPointerEnter={jiggle}>
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   Jelly portrait: a soft blob that leans, stretches and wobbles
   with the pointer (under-damped springs), wobbles when you
   scroll fast, and bounces when tapped.
   ───────────────────────────────────────────────────────────── */

const WOBBLY = { stiffness: 260, damping: 7, mass: 0.7 };

export function JellyPhoto({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scope, animate] = useAnimate();

  // pointer position over the photo, -0.5 … 0.5
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const vx = useVelocity(nx);
  const vy = useVelocity(ny);

  const skewX = useSpring(useTransform(nx, [-0.5, 0.5], [7, -7]), WOBBLY);
  const skewYPointer = useSpring(useTransform(ny, [-0.5, 0.5], [-4, 4]), WOBBLY);
  const stretchX = useSpring(useTransform([vx, vy], ([a, b]: number[]) => 1 + Math.min(Math.abs(a) * 0.04, 0.1) - Math.min(Math.abs(b) * 0.02, 0.05)), WOBBLY);
  const stretchY = useSpring(useTransform([vx, vy], ([a, b]: number[]) => 1 + Math.min(Math.abs(b) * 0.04, 0.1) - Math.min(Math.abs(a) * 0.02, 0.05)), WOBBLY);

  // fast scrolling makes it wobble too
  const { scrollY } = useScroll();
  const scrollV = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 10 });
  const skewScroll = useTransform(scrollV, [-3000, 3000], [-6, 6], { clamp: true });
  const skewY = useTransform(() => skewYPointer.get() + skewScroll.get());

  // the photo inside drifts the other way, so it feels like it's floating in gel
  const imgX = useSpring(useTransform(nx, [-0.5, 0.5], ["4%", "-4%"]), { stiffness: 120, damping: 18 });
  const imgY = useSpring(useTransform(ny, [-0.5, 0.5], ["4%", "-4%"]), { stiffness: 120, damping: 18 });

  const boing = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(
      scope.current,
      { scaleX: [1, 1.18, 0.86, 1.08, 0.96, 1.02, 1], scaleY: [1, 0.82, 1.14, 0.94, 1.04, 0.99, 1] },
      { duration: 0.9, ease: "easeOut" },
    );
  };

  return (
    <div className="relative w-full">
      <motion.div
        ref={ref}
        style={{ skewX, skewY, scaleX: stretchX, scaleY: stretchY }}
        onPointerMove={(e) => {
          const r = ref.current?.getBoundingClientRect();
          if (!r) return;
          nx.set((e.clientX - r.left) / r.width - 0.5);
          ny.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          nx.set(0);
          ny.set(0);
        }}
        onPointerDown={boing}
        data-cursor="Boing"
        className="relative aspect-[4/5] w-full origin-bottom"
      >
        <div ref={scope} className="blob relative h-full w-full overflow-hidden bg-accent shadow-[0_30px_60px_-25px_rgba(0,0,0,0.45)]">
          <motion.div className="absolute inset-[-6%]" style={{ x: imgX, y: imgY }}>
            <SkeletonImage
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 768px) 25vw, 80vw"
              className="object-cover"
              skeleton={
                <div className="relative h-full bg-surface">
                  <span className="absolute left-1/2 top-[22%] h-[34%] w-[40%] -translate-x-1/2 rounded-full bg-fg/10" />
                  <span className="absolute -bottom-[12%] left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-fg/10" />
                </div>
              }
            />
          </motion.div>
          {/* tint that follows the theme so the photo sits in the palette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-accent/40 via-transparent to-transparent mix-blend-multiply" />
        </div>
      </motion.div>

      {/* rotating sticker */}
      {caption && (
        <motion.svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 md:-right-6 md:-top-6 md:h-28 md:w-28"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          aria-hidden
        >
          <circle cx="60" cy="60" r="58" fill="var(--spark)" />
          <defs>
            <path id="sticker-path" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
          </defs>
          <text fill="var(--on-accent)" className="font-mono" style={{ fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            <textPath href="#sticker-path">{caption}</textPath>
          </text>
          <text x="60" y="68" textAnchor="middle" style={{ fontSize: 24 }}>
            👋
          </text>
        </motion.svg>
      )}
    </div>
  );
}
