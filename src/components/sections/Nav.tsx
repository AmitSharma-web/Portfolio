"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { GlideTrack } from "@/components/micro/GlideTrack";
import { Magnetic } from "@/components/ui/Magnetic";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { JellyText } from "@/components/ui/Jelly";
import { LocalTime } from "@/components/ui/LocalTime";
import { scrollToTarget } from "@/components/providers/SmoothScroll";
import { EASE, EASE_OUT } from "@/components/ui/Reveal";
import { useLoaded } from "@/lib/useLoaded";
import { site } from "@/lib/data";

const links = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "CV", href: "#cv" },
  { label: "Contact", href: "#contact" },
];

/** Which link's section is crossing the middle of the screen (-1 if none). */
function useCurrentSection() {
  const [current, setCurrent] = useState(-1);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(links.findIndex((l) => l.href === `#${e.target.id}`));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("main > section[id], footer[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return current;
}

export function Nav() {
  const current = useCurrentSection();
  const [hovered, setHovered] = useState<number | null>(null);
  const loaded = useLoaded();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 300 && !open);
    setScrolled(y > 40);
  });

  const go = (href: string) => {
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8"
        initial={{ y: "-120%" }}
        animate={{ y: loaded && !hidden ? "0%" : "-120%" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <div
          className={`mx-auto flex items-center justify-between rounded-full py-2 pl-5 pr-2 transition-[background-color,border-color,backdrop-filter] duration-500 ${
            scrolled ? "border border-line bg-bg/85 backdrop-blur-md" : "border border-transparent"
          }`}
        >
          <button onClick={() => go("#top")} className="font-display text-xl font-semibold tracking-tight">
            <JellyText text={site.nickname.toLowerCase()} />
            <span className="text-spark">.</span>
          </button>

          <nav aria-label="Main" data-quiet className="hidden md:block" onPointerLeave={() => setHovered(null)}>
            <GlideTrack index={hovered ?? current} pillClassName="bg-fg/10" className="gap-1">
            {links.map((l, i) => (
              <button
                key={l.href}
                data-glide
                onClick={() => go(l.href)}
                onPointerEnter={() => setHovered(i)}
                aria-current={i === current ? "location" : undefined}
                className="group relative overflow-hidden rounded-full px-4 py-2 text-sm"
              >
                <span className="block transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:-translate-y-[130%]">
                  {l.label}
                </span>
                <span className="absolute inset-x-4 top-2 block translate-y-[130%] font-serif italic text-accent transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0">
                  {l.label}
                </span>
              </button>
            ))}
            </GlideTrack>
          </nav>

          <div className="flex items-center gap-2">
            <span className="mr-2 hidden font-mono text-[11px] uppercase tracking-[0.15em] text-muted lg:inline">
              IST <LocalTime />
            </span>
            <ThemeToggle />
            <span className="hidden md:inline-block">
              <Magnetic>
              <button
                onClick={() => go("#contact")}
                className="jelly-hover rounded-full bg-fg px-5 py-2.5 text-sm text-bg transition-colors hover:bg-accent hover:text-on-accent"
              >
                Let&apos;s talk
              </button>
              </Magnetic>
            </span>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative h-10 w-10 rounded-full bg-fg md:hidden"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              <span className={`absolute left-3 right-3 h-[1.5px] bg-bg transition-all duration-500 ${open ? "top-1/2 rotate-45" : "top-[42%]"}`} />
              <span className={`absolute left-3 right-3 h-[1.5px] bg-bg transition-all duration-500 ${open ? "top-1/2 -rotate-45" : "top-[58%]"}`} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-surface px-6 pb-10 pt-28 md:hidden"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div>
              {links.map((l, i) => (
                <div key={l.href} className="overflow-hidden border-b border-line">
                  <motion.button
                    onClick={() => go(l.href)}
                    className="flex w-full items-baseline justify-between py-4 text-left font-display text-5xl font-semibold tracking-tight"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.15 + i * 0.05 }}
                  >
                    {l.label}
                    <span className="font-mono text-xs text-muted">0{i + 1}</span>
                  </motion.button>
                </div>
              ))}
            </div>
            <div className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              <p>{site.email}</p>
              <p className="mt-2">IST <LocalTime /></p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
