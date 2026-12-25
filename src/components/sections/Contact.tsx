"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { site, socials } from "@/lib/data";
import { HoldButton } from "@/components/micro/HoldButton";
import { LiquidHeart } from "@/components/micro/LiquidHeart";
import { replayIntro } from "@/components/intro/shared";
import { Magnetic } from "@/components/ui/Magnetic";
import { JellyText } from "@/components/ui/Jelly";
import { LocalTime } from "@/components/ui/LocalTime";
import { EASE_OUT, Scribble, SplitReveal } from "@/components/ui/Reveal";
import { scrollToTarget } from "@/components/providers/SmoothScroll";

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-20%", "0%"]);
  const radius = useTransform(scrollYProgress, [0, 0.6], [80, 32]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <motion.footer
      id="contact"
      ref={ref}
      style={{ borderTopLeftRadius: radius, borderTopRightRadius: radius }}
      className="relative overflow-hidden bg-fg px-5 pt-28 text-bg md:px-10 md:pt-40"
    >
      <motion.div style={{ y }}>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-60">06 / Contact</p>
        <h2 className="mt-8 font-display text-[15vw] font-semibold leading-[0.85] tracking-[-0.05em] md:text-[10vw]">
          <SplitReveal text="Let's build" />
          <br />
          <span className="font-serif font-normal italic">
            something <Scribble>good</Scribble>.
          </span>
        </h2>

        <div className="mt-16 grid gap-10 border-t border-bg/15 pt-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="mb-4 max-w-md opacity-70">
              Open to full-time roles, internships and freelance work. The fastest way to reach me is email.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.25}>
                <a
                  href={`mailto:${site.email}`}
                  data-cursor="Write"
                  className="jelly-hover group relative inline-flex overflow-hidden rounded-full bg-bg px-6 py-4 text-base text-fg md:px-8 md:text-2xl"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0" />
                  <span className="relative break-all transition-colors duration-500 group-hover:text-on-accent">{site.email}</span>
                </a>
              </Magnetic>
              <button
                onClick={copy}
                className="jelly-hover relative h-14 overflow-hidden rounded-full border border-bg/25 px-5 font-mono text-xs uppercase tracking-[0.15em] transition-colors hover:border-bg md:h-[68px]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "y" : "n"}
                    className="block"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>

          <ul className="flex flex-col md:col-span-4 md:col-start-9">
            {socials.map((s) => (
              <li key={s.label} className="border-b border-bg/15">
                <a
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group flex items-center justify-between py-4 text-lg"
                >
                  <span className="transition-transform duration-500 group-hover:translate-x-2">{s.label}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      <div className="mt-16 flex flex-col gap-8 border-t border-bg/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
        <LiquidHeart />
        <HoldButton
          label="Hold to replay the intro"
          holdingLabel="Keep holding…"
          doneLabel="Here we go"
          onConfirm={replayIntro}
          className="min-w-[15.5rem] self-start text-sm sm:self-auto"
        />
      </div>

      {/* giant signature: every letter is jelly; hover to squish it and turn it red */}
      <div className="signature mt-16 select-none overflow-hidden pt-[5vw]" data-cursor="Squish">
        <motion.div
          className="font-display text-[31vw] font-semibold leading-[0.75] tracking-[-0.06em] text-bg/[0.09]"
          initial={{ y: "40%" }}
          whileInView={{ y: "0%" }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE_OUT }}
        >
          <JellyText text="anshu." />
        </motion.div>
      </div>

      <div className="flex flex-col gap-3 border-t border-bg/15 py-6 font-mono text-[11px] uppercase tracking-[0.15em] opacity-60 md:flex-row md:items-center md:justify-between">
        <span>Designed &amp; built by hand in Himachal Pradesh</span>
        <span>
          Local time <LocalTime /> IST
        </span>
        <button onClick={() => scrollToTarget("#top")} className="text-left transition-opacity hover:opacity-100">
          Back to top ↑
        </button>
      </div>
    </motion.footer>
  );
}
