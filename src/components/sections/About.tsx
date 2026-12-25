"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { about, site } from "@/lib/data";
import { Eyebrow, FadeUp } from "@/components/ui/Reveal";
import { JellyPhoto } from "@/components/ui/Jelly";

/** A word that inks in as the paragraph scrolls past. */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="mr-[0.24em] inline-block">
      {children}
    </motion.span>
  );
}

export function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = about.statement.split(" ");

  return (
    <section id="about" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <div className="md:sticky md:top-32">
            <Eyebrow index="02">About</Eyebrow>
            <FadeUp delay={0.1} className="mx-auto mt-10 max-w-[280px] md:mx-0 md:max-w-none">
              <JellyPhoto src={site.photo} alt={`Portrait of ${site.name}`} caption="Amit Sharma · aka Anshu · " />
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                {site.name} · {site.town}
                <span className="mt-1 block normal-case tracking-normal font-serif italic text-[13px]">psst, poke the photo</span>
              </p>
            </FadeUp>
          </div>
        </div>

        <div className="md:col-span-9">
          <p ref={ref} className="font-display text-3xl font-medium leading-[1.12] tracking-[-0.02em] md:text-5xl lg:text-[3.6rem]">
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                {w}
              </Word>
            ))}
          </p>

          <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:mt-24 md:grid-cols-4">
            {about.facts.map((f, i) => (
              <FadeUp key={f.k} delay={i * 0.08} className="bg-bg p-5 md:p-7">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">{f.k}</div>
                <div className="mt-3 font-display text-xl font-medium tracking-tight md:text-2xl">{f.v}</div>
              </FadeUp>
            ))}
          </div>

          <FadeUp delay={0.1} className="mt-6 flex items-start gap-4 rounded-2xl border border-line p-5 md:p-7">
            <span className="mt-1.5 inline-flex h-2 w-2 shrink-0 rounded-full bg-spark" />
            <p className="text-fg/80">
              <span className="font-serif italic">Right now:</span> {about.now}
            </p>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
