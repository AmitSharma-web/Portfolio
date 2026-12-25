"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { CVDocument } from "@/components/cv/CVDocument";
import { DownloadButton } from "@/components/micro/DownloadButton";
import { Magnetic } from "@/components/ui/Magnetic";
import { Eyebrow, FadeUp, SplitReveal } from "@/components/ui/Reveal";
import { site } from "@/lib/data";

/** 210mm at 96dpi ≈ 794px. The preview is the real CV, scaled down. */
const SHEET_W = 794;
const SHEET_H = 1123;
const SCALE = 0.48;

export function CV() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  // the sheet lies back on the "desk" and stands up as you arrive
  const lie = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [120, 0]);

  const tx = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const ty = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const rotateX = useTransform(() => lie.get() + tx.get());

  return (
    <section id="cv" ref={ref} className="overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <div className="grid items-center gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow index="05">Curriculum vitae</Eyebrow>
          <h2 className="mt-6 font-display text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-7xl">
            <SplitReveal text="All of it," />
            <br />
            <span className="font-serif font-normal italic text-accent">
              <SplitReveal text="on one page" delay={0.1} />
            </span>
          </h2>
          <FadeUp delay={0.1} className="mt-8 max-w-md text-fg/75">
            Education, skills, projects and what I&apos;m working on now, on a single A4 page. Download the
            PDF or open the web version.
          </FadeUp>
          <FadeUp delay={0.2} className="mt-10 flex flex-wrap gap-3">
            <Magnetic>
              <DownloadButton href={site.cvPdf} label="Download CV" />
            </Magnetic>
            <Magnetic>
              <Link
                href="/cv"
                target="_blank"
                className="jelly-hover inline-flex items-center rounded-full border border-line px-7 py-4 transition-colors hover:border-fg"
              >
                View online
              </Link>
            </Magnetic>
          </FadeUp>
        </div>

        <div className="flex justify-center [perspective:1600px] md:col-span-7">
          <motion.div
            style={{ rotateX, rotateY: ty, y: lift, width: SHEET_W * SCALE, height: SHEET_H * SCALE }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              ty.set(((e.clientX - r.left) / r.width - 0.5) * 16);
              tx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
            }}
            onPointerLeave={() => {
              tx.set(0);
              ty.set(0);
            }}
            data-cursor="CV"
            className="relative shrink-0 rounded-sm shadow-[0_40px_80px_-20px_rgba(0,0,0,0.35),0_0_0_1px_rgba(0,0,0,0.05)]"
          >
            <div className="pointer-events-none origin-top-left" style={{ transform: `scale(${SCALE})`, width: SHEET_W }}>
              <CVDocument />
            </div>
            {/* paper sheen */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/5" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
