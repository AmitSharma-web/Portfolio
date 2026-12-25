"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { skillGroups } from "@/lib/data";
import { EASE_OUT, Eyebrow, FadeUp, SplitReveal } from "@/components/ui/Reveal";

/* ─────────────────────────────────────────────────────────────
   Every skill becomes a chip on the surface of a sphere.
   Points are spread evenly with a Fibonacci lattice, projected
   with a simple perspective each frame, and written straight to
   the DOM (no React re-render per frame).
   ───────────────────────────────────────────────────────────── */

const ITEMS = skillGroups.flatMap((g, gi) => g.items.map((label) => ({ label, gi })));
const POINTS = ITEMS.map((_, i) => {
  const n = ITEMS.length;
  const y = 1 - ((i + 0.5) / n) * 2;
  const r = Math.sqrt(1 - y * y);
  const theta = i * Math.PI * (3 - Math.sqrt(5)); // golden angle
  return [Math.cos(theta) * r, y, Math.sin(theta) * r] as const;
});
const PERSPECTIVE = 2.4; // in sphere radii

function SkillGlobe({ active, onHoverGroup }: { active: number | null; onHoverGroup: (g: number | null) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLSpanElement | null)[]>([]);
  const activeRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const s = {
      rx: -0.3,
      ry: 0,
      vx: 0,
      vy: reduce ? 0 : 0.004,
      radius: 0, // grows from 0 → R when the globe first enters view
      R: 200,
      dragging: false,
      lastX: 0,
      lastY: 0,
      visible: false,
      entered: false,
    };

    const measure = () => {
      const w = Math.min(el.clientWidth, el.clientHeight);
      s.R = w * (w < 500 ? 0.3 : 0.36);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (e.isIntersecting) s.entered = true;
    });
    io.observe(el);

    const down = (e: PointerEvent) => {
      s.dragging = true;
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.vy = dx * 0.006;
      s.vx = -dy * 0.006;
    };
    const up = () => {
      s.dragging = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!s.visible) return;

      // inertia, settling back into a slow idle spin
      if (!s.dragging) {
        s.vy += ((reduce ? 0 : 0.004) - s.vy) * 0.03;
        s.vx *= 0.94;
      }
      s.ry += s.vy;
      s.rx = Math.max(-1.2, Math.min(1.2, s.rx + s.vx));

      // the globe tips toward you as the section scrolls past
      const rect = el.getBoundingClientRect();
      const progress = (innerHeight - rect.top) / (innerHeight + rect.height);
      const rx = s.rx + (progress - 0.5) * 0.9;

      // entrance: chips burst out from the centre
      const target = s.entered ? s.R : 0;
      s.radius += (target - s.radius) * (reduce ? 1 : 0.06);

      const cy = Math.cos(s.ry), sy = Math.sin(s.ry);
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const act = activeRef.current;

      for (let i = 0; i < POINTS.length; i++) {
        const chip = chips.current[i];
        if (!chip) continue;
        const [x, y, z] = POINTS[i];
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;

        const scale = PERSPECTIVE / (PERSPECTIVE - z2);
        const depth = (z2 + 1) / 2; // 0 back … 1 front
        const dim = act !== null && ITEMS[i].gi !== act;
        const px = x1 * s.radius * scale;
        const py = y2 * s.radius * scale;

        chip.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(scale * (dim ? 0.85 : 1)).toFixed(3)})`;
        chip.style.opacity = ((0.18 + depth * 0.82) * (dim ? 0.25 : 1)).toFixed(3);
        chip.style.zIndex = String(Math.round(depth * 100));
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={stage}
      data-cursor="Drag"
      className="relative mx-auto aspect-square w-full max-w-[640px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      {/* orbit rings, tilted in 3D and slowly turning */}
      <div className="pointer-events-none absolute inset-0 [perspective:900px]">
        {[
          { size: "86%", tilt: 72, dur: 26, dashed: false },
          { size: "100%", tilt: 64, dur: 38, dashed: true },
          { size: "70%", tilt: 80, dur: 18, dashed: true },
        ].map((r, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
            style={{ width: r.size, height: r.size, transform: `translate(-50%,-50%) rotateX(${r.tilt}deg) rotateY(${i * 18 - 18}deg)` }}
          >
            <motion.div
              className={`h-full w-full rounded-full border ${r.dashed ? "border-dashed border-line" : "border-accent/30"}`}
              animate={{ rotate: i % 2 ? -360 : 360 }}
              transition={{ duration: r.dur, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
            </motion.div>
          </div>
        ))}
      </div>

      {/* glowing core */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 z-50 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full md:h-36 md:w-36"
        style={{
          background: "radial-gradient(circle at 35% 30%, color-mix(in oklab, var(--accent) 55%, var(--bg)), color-mix(in oklab, var(--accent) 12%, var(--bg)) 70%)",
          boxShadow: "0 0 80px -10px color-mix(in oklab, var(--accent) 60%, transparent), inset 0 -10px 30px rgb(0 0 0 / 0.15)",
        }}
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.2 }}
      >
        <span className="font-display text-4xl font-semibold leading-none tracking-tight text-fg md:text-5xl">{ITEMS.length}</span>
        <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-fg/70">tools</span>
      </motion.div>

      {/* the chips */}
      <div className="absolute left-1/2 top-1/2">
        {ITEMS.map((it, i) => (
          <span
            key={it.label}
            ref={(n) => {
              chips.current[i] = n;
            }}
            onPointerEnter={() => onHoverGroup(it.gi)}
            onPointerLeave={() => onHoverGroup(null)}
            className="absolute left-0 top-0 opacity-0 will-change-transform"
          >
            <span
              className={`jelly-hover block whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm transition-[background-color,color,border-color] duration-300 sm:px-3.5 sm:py-1.5 sm:text-sm md:text-[15px] ${
                active === it.gi
                  ? "border-accent bg-accent text-on-accent"
                  : "border-line bg-bg text-fg"
              }`}
            >
              {it.label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Group row: the title rolls over like a cube face on hover. */
function GroupRow({
  g,
  i,
  active,
  onHover,
}: {
  g: (typeof skillGroups)[number];
  i: number;
  active: boolean;
  onHover: (g: number | null) => void;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, rotateX: -80, y: 30 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease: EASE_OUT, delay: i * 0.08 }}
      style={{ transformOrigin: "50% 0%" }}
      className="[perspective:800px]"
    >
      <button
        onPointerEnter={() => onHover(i)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(i)}
        onBlur={() => onHover(null)}
        onClick={() => onHover(active ? null : i)}
        className="group relative flex w-full items-center gap-5 border-b border-line py-5 text-left"
      >
        <span
          className={`absolute bottom-[-1px] left-0 h-px w-full origin-left bg-accent transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${active ? "scale-x-100" : "scale-x-0"}`}
        />
        <span className={`font-mono text-xs transition-colors ${active ? "text-accent" : "text-muted"}`}>0{i + 1}</span>

        {/* 3D rolling title: two faces of a cube */}
        <span className="relative block h-[1.15em] flex-1 font-display text-3xl font-semibold tracking-tight [perspective:600px] md:text-4xl">
          <span
            className="relative block h-full transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] [transform-style:preserve-3d]"
            style={{ transform: active ? "rotateX(90deg)" : "rotateX(0deg)", transformOrigin: "50% 50% -0.575em" }}
          >
            <span className="absolute inset-0 [backface-visibility:hidden]">{g.title}</span>
            <span
              className="absolute inset-0 font-serif font-normal italic text-accent [backface-visibility:hidden]"
              style={{ transform: "rotateX(-90deg)", transformOrigin: "50% 50% -0.575em" }}
            >
              {g.title}
            </span>
          </span>
        </span>

        <span className="hidden text-right text-sm text-muted sm:block">
          <span className="font-serif italic">{g.note}</span>
          <span className="block font-mono text-[11px] uppercase tracking-[0.15em]">{g.items.length} tools</span>
        </span>
      </button>
    </motion.li>
  );
}

export function Skills() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section id="skills" className="relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <div className="grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow index="03">Skills</Eyebrow>
          <h2 className="mt-6 font-display text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-8xl">
            <SplitReveal text="Tools I" />
            <br />
            <span className="font-serif font-normal italic text-accent">
              <SplitReveal text="think with" delay={0.1} />
            </span>
          </h2>
          <FadeUp delay={0.1} className="mt-6 max-w-sm text-fg/70">
            Drag the globe to spin it. Hover a group to light up its tools.
          </FadeUp>

          <ul className="mt-10 border-t border-line">
            {skillGroups.map((g, i) => (
              <GroupRow key={g.title} g={g} i={i} active={active === i} onHover={setActive} />
            ))}
          </ul>
        </div>

        <div className="md:col-span-7">
          <SkillGlobe active={active} onHoverGroup={setActive} />
        </div>
      </div>
    </section>
  );
}
