"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { HeroScene } from "@/components/three/HeroScene";
import { EASE_OUT, Scribble, SplitReveal } from "@/components/ui/Reveal";
import { Magnetic } from "@/components/ui/Magnetic";
import { scrollToTarget } from "@/components/providers/SmoothScroll";
import { useLoaded } from "@/lib/useLoaded";
import { site } from "@/lib/data";

const rise = (show: boolean, delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: show ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined,
  transition: { duration: 1.1, ease: EASE_OUT, delay },
});

export function Hero() {
  const loaded = useLoaded();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative h-svh min-h-[640px] overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: 1 } : undefined}
        transition={{ duration: 1.6 }}
      >
        <HeroScene />
      </motion.div>
      {/* soften the top for the nav and melt the bottom into the page */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[radial-gradient(70%_60%_at_15%_65%,var(--bg)_0%,transparent_70%)] opacity-80 md:w-2/3" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg via-bg/70 to-transparent" />

      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 flex h-full flex-col justify-between px-5 pb-8 pt-28 md:px-10 md:pb-10 md:pt-32"
      >
        <div className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <motion.p {...rise(loaded, 0.1)}>
            Portfolio / 2026
            <br />
            {site.coords}
          </motion.p>
          <motion.p {...rise(loaded, 0.2)} className="flex items-center gap-2 text-right">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Open to work
          </motion.p>
        </div>

        <div>
          <motion.p {...rise(loaded, 0.3)} className="mb-3 font-serif text-2xl italic md:text-3xl">
            Namaste! I&apos;m {site.nickname}, or officially,
          </motion.p>
          <h1 className="font-display text-[19vw] font-semibold leading-[0.82] tracking-[-0.045em] md:text-[13.5vw]">
            <span className="block">
              <SplitReveal text={site.firstName} play={loaded} delay={0.35} stagger={0.05} />
            </span>
            <span className="block md:pl-[12vw]">
              <SplitReveal text={site.lastName} play={loaded} delay={0.55} stagger={0.05} />
              <span className="text-spark">.</span>
            </span>
          </h1>

          <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-12 md:items-end">
            <motion.p {...rise(loaded, 1)} className="max-w-sm text-base leading-relaxed text-fg/80 md:col-span-5 md:text-lg">
              {site.shortRole} building with{" "}
              <Scribble play={loaded} delay={1.6}>MERN</Scribble>, Next.js &amp; Flutter, from the
              mountains of Himachal.
            </motion.p>
            <motion.ul
              {...rise(loaded, 1.1)}
              className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.15em] md:col-span-5 md:col-start-7"
            >
              {["BCA · 2026", "MERN Stack", "Next.js + TS", "Flutter"].map((t) => (
                <li key={t} className="rounded-full border border-line bg-bg/70 px-3 py-1.5">
                  {t}
                </li>
              ))}
            </motion.ul>
            <motion.div
              className="hidden md:col-span-1 md:col-start-12 md:block md:justify-self-end"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={loaded ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 1, ease: EASE_OUT, delay: 1.2 }}
            >
              <Magnetic strength={0.5}>
                <button
                  onClick={() => scrollToTarget("#work")}
                  data-cursor="Scroll"
                  aria-label="Scroll to work"
                  className="jelly-hover flex h-20 w-20 items-center justify-center rounded-full border border-line bg-bg/70"
                >
                  <motion.span
                    className="block h-6 w-px bg-fg"
                    animate={{ scaleY: [0, 1, 1], originY: [0, 0, 1], y: [0, 0, 6] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                </button>
              </Magnetic>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
