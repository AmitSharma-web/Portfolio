"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { projects, type Project } from "@/lib/data";
import { GlideTrack } from "@/components/micro/GlideTrack";
import { ProjectMenu } from "@/components/micro/ProjectMenu";
import { SearchExpand } from "@/components/micro/SearchExpand";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { JellyText } from "@/components/ui/Jelly";
import { EASE_OUT, Eyebrow, FadeUp, SplitReveal } from "@/components/ui/Reveal";

const uses = (p: Project, names: string[]) => p.stack.some((s) => names.some((n) => s.startsWith(n)));

const FILTERS: { label: string; match: (p: Project) => boolean }[] = [
  { label: "All", match: () => true },
  { label: "Live", match: (p) => !!p.live },
  { label: "Full-stack", match: (p) => uses(p, ["Express", "MERN", "Node.js"]) },
  { label: "Mobile", match: (p) => uses(p, ["Flutter"]) },
];

const matchesQuery = (p: Project, query: string) => {
  const text = [p.title, p.kind, p.summary, ...p.stack].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
};

const TILT = { stiffness: 220, damping: 14, mass: 0.6 };

/**
 * A typographic index of projects that can be filtered and searched.
 * Desktop: hovering a row brings up a preview card that follows the pointer.
 * Mobile: each row carries its own cover.
 */
export function Work() {
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 150, damping: 20, mass: 0.5 });
  const y = useSpring(my, { stiffness: 150, damping: 20, mass: 0.5 });

  // Velocity Tilt: the card leans into its own speed on all three axes,
  // on a loose spring so it swings past level before settling
  const vx = useVelocity(x);
  const vy = useVelocity(y);
  const rotateY = useSpring(useTransform(vx, [-1800, 1800], [-28, 28]), TILT);
  const rotateX = useSpring(useTransform(vy, [-1800, 1800], [24, -24]), TILT);
  const rotateZ = useSpring(useTransform(vx, [-1800, 1800], [-9, 9]), TILT);

  const shown = projects.filter((p) => FILTERS[filter].match(p) && matchesQuery(p, query.trim()));
  // an open menu needs the space, so the preview steps aside
  const preview = menu === null ? shown.find((p) => p.slug === active) : undefined;

  const reset = () => {
    setFilter(0);
    setQuery("");
  };

  return (
    <section
      id="work"
      className="relative px-5 py-28 md:px-10 md:py-40"
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow index="01">Selected work</Eyebrow>
          <h2 className="mt-6 font-display text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-8xl">
            <SplitReveal text="Things I've" />
            <br />
            <span className="font-serif font-normal italic text-accent">
              <SplitReveal text="built & shipped" delay={0.15} />
            </span>
          </h2>
        </div>
        <FadeUp className="max-w-xs text-muted">
          Click a project to open it, or use its Links menu to go straight to the live site or the code.
        </FadeUp>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter projects" data-quiet className="rounded-full border border-line px-1">
          <GlideTrack index={filter} className="h-[42px]">
            {FILTERS.map((f, i) => (
              <button
                key={f.label}
                type="button"
                data-glide
                aria-pressed={i === filter}
                onClick={() => setFilter(i)}
                className={`relative h-full rounded-full px-3.5 text-sm transition-colors duration-300 sm:px-5 ${
                  i === filter ? "text-bg" : "text-muted hover:text-fg"
                }`}
              >
                {f.label}
              </button>
            ))}
          </GlideTrack>
        </div>
        <SearchExpand value={query} onChange={setQuery} label="Search projects" placeholder="Try MongoDB or Flutter" />
      </div>
      <p role="status" className="sr-only">
        {shown.length} of {projects.length} projects shown
      </p>

      <ul className="relative border-t border-line" onPointerLeave={() => setActive(null)}>
        <AnimatePresence mode="popLayout">
          {shown.map((p) => {
            const i = projects.indexOf(p);
            const href = p.live ?? p.code;
            const dim = preview !== undefined && preview !== p;
            const cursor = p.live ? "Visit" : "Code";
            return (
              <motion.li
                key={p.slug}
                layout="position"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-5% 0px" }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
                // the row with an open menu rises above the rows after it
                className={`relative w-full border-b border-line ${menu === p.slug ? "z-20" : ""}`}
              >
                <div
                  onPointerEnter={() => setActive(p.slug)}
                  className={`group relative grid grid-cols-12 items-center gap-y-4 py-7 transition-opacity duration-500 md:py-9 ${dim ? "md:opacity-30" : ""}`}
                >
                  {/* makes the whole row clickable; the title is the real link */}
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor={cursor}
                      tabIndex={-1}
                      aria-hidden
                      className="absolute inset-0 z-[1]"
                    />
                  )}
                  <span className="col-span-2 font-mono text-xs text-muted md:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {/* above the row's link so its letters still react; gaps click through */}
                  <h3 className="pointer-events-none relative z-[2] col-span-10 font-display text-4xl font-semibold tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-4 md:col-span-5 md:text-6xl">
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" data-cursor={cursor} className="pointer-events-auto">
                        <JellyText text={p.title} />
                      </a>
                    ) : (
                      <JellyText text={p.title} className="pointer-events-auto" />
                    )}
                  </h3>
                  <p className="col-span-12 text-sm text-muted md:col-span-3">
                    {p.kind}
                    <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.15em]">
                      {p.stack.join(" · ")}
                    </span>
                  </p>
                  <div className="col-span-12 flex items-center justify-between font-mono text-xs text-muted md:col-span-3 md:justify-end md:gap-6">
                    <span>{p.year}</span>
                    {href ? (
                      <ProjectMenu
                        p={p}
                        open={menu === p.slug}
                        // only the open menu may close itself, so switching rows works
                        onOpenChange={(open) => setMenu((m) => (open ? p.slug : m === p.slug ? null : m))}
                      />
                    ) : (
                      <span className="flex h-10 items-center px-4">Local builds</span>
                    )}
                  </div>
                  <div className="col-span-12 aspect-[16/10] overflow-hidden rounded-xl md:hidden">
                    <ProjectCover p={p} sizes="100vw" />
                  </div>
                  <p className="col-span-12 max-w-xl text-sm leading-relaxed text-fg/70 md:col-span-6 md:col-start-2">
                    {p.summary}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {shown.length === 0 && (
        <div data-quiet className="py-16 text-center">
          <p className="text-lg">No projects match that.</p>
          <button type="button" onClick={reset} className="mt-3 text-accent underline underline-offset-4">
            Show all projects
          </button>
        </div>
      )}

      {/* floating preview (desktop, fine pointers only) */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 hidden h-[260px] w-[400px] [@media(pointer:fine)]:md:block"
        style={{ x, y, rotateX, rotateY, rotateZ, transformPerspective: 900, translateX: "-50%", translateY: "-50%" }}
      >
        <AnimatePresence mode="popLayout">
          {preview && (
            <motion.div
              key={preview.slug}
              className="absolute inset-0 overflow-hidden rounded-2xl shadow-2xl shadow-black/30"
              initial={{ opacity: 0, scale: 0.85, clipPath: "inset(50% 0 50% 0 round 16px)" }}
              animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0 0% 0 round 16px)" }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <ProjectCover p={preview} sizes="400px" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
