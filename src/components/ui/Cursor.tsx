"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";

const FINE = "(pointer: fine)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Head + tail drops. Each drop chases the one in front of it. */
const DROPS = [10, 8.5, 7.5, 6.5, 5.5, 4.5, 3.5];
const FOLLOW = 0.42;
/** Size over small controls. Much smaller and the goo filter would erase it. */
const QUIET = 7;

/**
 * Liquid cursor: a chain of drops run through an SVG "goo" filter
 * (blur, then a hard alpha threshold), so they melt into a single
 * blob that stretches into a tail while moving and pulls back into
 * one round drop when the pointer stops.
 *
 * Over links the head swells, and over [data-quiet] it stays small so the
 * control underneath is visible. Over [data-cursor="Label"] the blob
 * shrinks away and a label bubble pops out instead.
 */
export function Cursor() {
  const enabled = useSyncExternalStore(subscribe, () => window.matchMedia(FINE).matches, () => false);
  const [label, setLabel] = useState<string | null>(null);
  const circles = useRef<(SVGCircleElement | null)[]>([]);
  const group = useRef<SVGGElement>(null);

  const lx = useMotionValue(-100);
  const ly = useMotionValue(-100);
  const bx = useSpring(lx, { stiffness: 350, damping: 22 });
  const by = useSpring(ly, { stiffness: 350, damping: 22 });

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const s = {
      x: -100,
      y: -100,
      pts: DROPS.map(() => ({ x: -100, y: -100 })),
      headR: DROPS[0],
      target: DROPS[0],
      squish: 0,
      hidden: false,
    };

    const move = (e: PointerEvent) => {
      s.x = e.clientX;
      s.y = e.clientY;
      lx.set(e.clientX);
      ly.set(e.clientY);
      s.hidden = false;
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      const l = t?.dataset.cursor || null;
      setLabel(l);
      const quiet = (e.target as HTMLElement).closest("[data-quiet]");
      s.target = l ? 0 : quiet ? QUIET : t ? 22 : DROPS[0];
    };
    const press = () => {
      s.squish = 1;
    };
    const leave = () => {
      s.hidden = true;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", press);
    document.documentElement.addEventListener("pointerleave", leave);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      // each drop chases the one ahead → a stretchy tail
      s.pts.forEach((p, i) => {
        const lead = i === 0 ? s : s.pts[i - 1];
        const f = i === 0 ? 0.55 : FOLLOW;
        p.x += (lead.x - p.x) * f;
        p.y += (lead.y - p.y) * f;
      });
      s.headR += (s.target - s.headR) * 0.18;
      s.squish *= 0.85;

      s.pts.forEach((p, i) => {
        const c = circles.current[i];
        if (!c) return;
        const base = i === 0 ? s.headR : DROPS[i] * Math.min(1.4, s.target / DROPS[0]);
        const r = Math.max(0, base * (1 + s.squish * (i === 0 ? 0.6 : 0.2)));
        c.setAttribute("cx", p.x.toFixed(1));
        c.setAttribute("cy", p.y.toFixed(1));
        c.setAttribute("r", r.toFixed(2));
      });
      if (group.current) group.current.style.opacity = s.hidden ? "0" : "1";
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", press);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, lx, ly]);

  if (!enabled) return null;

  return (
    <>
      <svg aria-hidden className="pointer-events-none fixed inset-0 z-[70] h-full w-full">
        <defs>
          <filter id="goo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
        <g ref={group} filter="url(#goo)" fill="var(--spark)" className="transition-opacity duration-300">
          {DROPS.map((r, i) => (
            <circle
              key={i}
              ref={(n) => {
                circles.current[i] = n;
              }}
              cx={-100}
              cy={-100}
              r={r}
            />
          ))}
        </g>
      </svg>

      {/* label bubble */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[71]"
        style={{ x: bx, y: by }}
      >
        <AnimatePresence>
          {label && (
            <motion.div
              key={label}
              className="flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-spark font-mono text-[10px] uppercase tracking-[0.2em] text-white"
              initial={{ scale: 0, borderRadius: "50%" }}
              animate={{ scale: [0, 1.2, 0.9, 1.05, 1], borderRadius: ["50%", "42% 58% 55% 45%", "50%"] }}
              exit={{ scale: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              {label}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
