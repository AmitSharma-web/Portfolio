"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { journey } from "@/lib/data";
import { EASE_OUT, Eyebrow, SplitReveal } from "@/components/ui/Reveal";

/** Timeline whose spine draws itself as you scroll; each stop lights up when reached. */
export function Journey() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="journey" className="px-5 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-32">
            <Eyebrow index="04">Journey</Eyebrow>
            <h2 className="mt-6 font-display text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-7xl">
              <SplitReveal text="The path" />
              <br />
              <span className="font-serif font-normal italic text-accent">
                <SplitReveal text="so far" delay={0.1} />
              </span>
            </h2>
          </div>
        </div>

        <ol ref={ref} className="relative md:col-span-8">
          <div className="absolute bottom-0 left-[7px] top-0 w-px bg-line" />
          <motion.div style={{ scaleY }} className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-accent" />
          {journey.map((j, i) => (
            <motion.li
              key={j.title}
              className="relative pb-14 pl-12 last:pb-0"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-15% 0px" }}
              transition={{ duration: 1, ease: EASE_OUT }}
            >
              <motion.span
                className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-accent bg-bg"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1, backgroundColor: i === 0 ? "var(--accent)" : "var(--bg)" }}
                viewport={{ once: true, margin: "-20% 0px" }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
              />
              <div className="font-mono text-xs uppercase tracking-[0.15em] text-accent">{j.when}</div>
              <h3 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">{j.title}</h3>
              <div className="mt-1 font-serif italic text-muted">{j.where}</div>
              <p className="mt-4 max-w-lg text-fg/75">{j.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
