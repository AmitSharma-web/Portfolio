"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/lib/data";
import { finishIntro, lockScroll, timeline } from "./shared";

/* Greetings from home outward: Himachal and India first, then the world. */
const GREETINGS: { word: string; lang: string }[] = [
  { word: "Namaste", lang: "Hindi" },
  { word: "नमस्ते", lang: "Devanagari" },
  { word: "Ram Ram", lang: "Pahadi · Himachal" },
  { word: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ", lang: "Punjabi" },
  { word: "নমস্কার", lang: "Bengali" },
  { word: "வணக்கம்", lang: "Tamil" },
  { word: "నమస్కారం", lang: "Telugu" },
  { word: "ನಮಸ್ಕಾರ", lang: "Kannada" },
  { word: "നമസ്കാരം", lang: "Malayalam" },
  { word: "નમસ્તે", lang: "Gujarati" },
  { word: "Hello", lang: "English" },
  { word: "Hola", lang: "Spanish" },
  { word: "Bonjour", lang: "French" },
  { word: "Ciao", lang: "Italian" },
  { word: "Hallo", lang: "German" },
  { word: "Olá", lang: "Portuguese" },
  { word: "Hej", lang: "Swedish" },
  { word: "Salaam", lang: "Urdu" },
  { word: "مرحبا", lang: "Arabic" },
  { word: "Merhaba", lang: "Turkish" },
  { word: "Привет", lang: "Russian" },
  { word: "Γειά σου", lang: "Greek" },
  { word: "שלום", lang: "Hebrew" },
  { word: "สวัสดี", lang: "Thai" },
  { word: "Xin chào", lang: "Vietnamese" },
  { word: "こんにちは", lang: "Japanese" },
  { word: "안녕하세요", lang: "Korean" },
  { word: "你好", lang: "Mandarin" },
];

/** Where earlier greetings come to rest as faint echoes around the edges (% of screen). */
const ECHO_SLOTS: { x: number; y: number; size: string }[] = [
  { x: 14, y: 15, size: "text-2xl md:text-4xl" },
  { x: 50, y: 11, size: "text-xl md:text-3xl" },
  { x: 84, y: 17, size: "text-2xl md:text-4xl" },
  { x: 10, y: 34, size: "text-lg md:text-2xl" },
  { x: 90, y: 35, size: "text-xl md:text-3xl" },
  { x: 12, y: 66, size: "text-xl md:text-3xl" },
  { x: 88, y: 64, size: "text-lg md:text-2xl" },
  { x: 18, y: 84, size: "text-2xl md:text-4xl" },
  { x: 50, y: 80, size: "text-lg md:text-2xl" },
  { x: 80, y: 85, size: "text-2xl md:text-4xl" },
  { x: 32, y: 26, size: "text-base md:text-xl" },
  { x: 68, y: 74, size: "text-base md:text-xl" },
];

/**
 * Time each greeting stays on screen. The rhythm "breathes": it lingers
 * on the first word, speeds up through the middle, then slows again
 * before landing on the name, so it never feels like a flicker.
 */
const FIRST_HOLD = 700;
const DURATIONS = GREETINGS.map((_, k) => {
  if (k === 0) return FIRST_HOLD;
  const t = k / (GREETINGS.length - 1); // 0…1
  return Math.round(62 + 170 * Math.pow(2 * t - 1, 2)); // ~230 → 62 → ~230 ms
});

const EASE_IO = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.7, 0, 0.84, 0] as const;

/** Greeting text size relative to the full-size name, for a seamless hand-off. */
const NAME_START_SCALE = 0.2;

/** Where the name and its dot sit on screen, measured once the font has loaded. */
type Layout = { fs: number; x0: number; base: number; dx: number; dy: number; r: number; cx: number; cy: number };

type Phase = "greet" | "name" | "grow" | "holes" | "dive" | "fade" | "gone";

/**
 * Entry animation: greetings in many languages → "anshu." → the name
 * grows to fill the screen → its letters become windows onto the site
 * → the camera dives through them.
 *
 * Coming back in the same session skips straight to the name.
 */
export function Intro() {
  const [phase, setPhase] = useState<Phase>("greet");
  const [i, setI] = useState(0);
  // decided once per mount (React dev mode runs effects twice)
  const quickRef = useRef<boolean | null>(null);
  const measureRef = useRef<SVGTextElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  // Lay out "anshu" + a round dot, centred. The dive zooms into the dot,
  // so the site opens up as one smooth circle instead of sliding past letters.
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      const el = measureRef.current;
      if (!alive || !el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fs = Math.min(vw * 0.3, vh * 0.46);
      el.style.fontSize = `${fs}px`;
      const w = el.getComputedTextLength();
      const gap = fs * 0.03;
      const r = fs * 0.085;
      const x0 = vw / 2 - (w + gap + 2 * r) / 2;
      const base = vh / 2 + fs * 0.26; // centres the lowercase x-height
      setLayout({ fs, x0, base, dx: x0 + w + gap + r, dy: base - r, r, cx: vw / 2, cy: vh / 2 });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    lockScroll();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return timeline([[300, () => { setPhase("gone"); finishIntro(); }]]);
    }

    if (quickRef.current === null) {
      try {
        quickRef.current = sessionStorage.getItem("intro-seen") === "1";
        sessionStorage.setItem("intro-seen", "1");
      } catch {
        quickRef.current = false;
      }
    }
    const quick = quickRef.current;

    const steps: [number, () => void][] = [];
    let t = 0;
    if (!quick) {
      for (let k = 1; k < GREETINGS.length; k++) {
        t += DURATIONS[k - 1];
        steps.push([t, () => setI(k)]);
      }
      t += DURATIONS[GREETINGS.length - 1];
    }
    const nameAt = quick ? 50 : t;
    steps.push(
      [nameAt, () => setPhase("name")],
      [nameAt + 450, () => setPhase("grow")],
      [nameAt + 1350, () => { setPhase("holes"); finishIntro(); }],
      [nameAt + 1600, () => setPhase("dive")],
      [nameAt + 2650, () => setPhase("fade")],
      [nameAt + 3000, () => setPhase("gone")],
    );
    return timeline(steps);
  }, []);

  if (phase === "gone") return null;

  const greeting = phase === "greet";
  const nameShown = phase !== "greet";
  const diving = phase === "dive" || phase === "fade";
  const small = phase === "greet" || phase === "name";

  // outer group: grows the name around the screen centre
  const grow = {
    animate: { scale: small ? NAME_START_SCALE : 1 },
    transition: { scale: phase === "grow" ? { duration: 0.9, ease: EASE_IO } : { duration: 0 } },
  };
  // inner group: dives into the dot
  const dive = {
    animate: { scale: diving ? 80 : 1 },
    transition: { scale: diving ? { duration: 1.3, ease: EASE_IN } : { duration: 0 } },
  };
  const font = { fontFamily: "var(--font-bricolage), sans-serif", fontWeight: 600, letterSpacing: "-0.05em" };

  const name = (dot: string) =>
    layout && (
      <>
        <text x={layout.x0} y={layout.base} style={{ ...font, fontSize: layout.fs }}>
          anshu
        </text>
        <circle cx={layout.dx} cy={layout.dy} r={layout.r} fill={dot} />
      </>
    );
  const around = (x: number, y: number) => ({ transformBox: "view-box" as const, transformOrigin: `${x}px ${y}px` });

  return (
    <motion.div
      className="fixed inset-0 z-[80]"
      animate={{ opacity: phase === "fade" ? 0 : 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* the cover, with the name cut out of it once the holes open */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        {/* invisible copy used only to measure the word */}
        <text ref={measureRef} style={{ ...font, visibility: "hidden" }} x={-9999} y={-9999}>
          anshu
        </text>

        {layout && (
          <>
            <defs>
              <mask id="intro-mask">
                <rect width="100%" height="100%" fill="white" />
                <motion.g
                  fill="black"
                  style={around(layout.cx, layout.cy)}
                  initial={{ scale: NAME_START_SCALE, opacity: 0 }}
                  animate={{ ...grow.animate, opacity: phase === "holes" || diving ? 1 : 0 }}
                  transition={{ ...grow.transition, opacity: { duration: 0 } }}
                >
                  <motion.g initial={{ scale: 1 }} {...dive}>
                    {/* invisible square centred on the dot: Motion scales SVG groups
                        around their bounding-box centre, so this pins it to the dot */}
                    <rect
                      x={layout.dx - layout.cx * 4}
                      y={layout.dy - layout.cx * 4}
                      width={layout.cx * 8}
                      height={layout.cx * 8}
                      fill="none"
                    />
                    {name("black")}
                  </motion.g>
                </motion.g>
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="var(--fg)" mask="url(#intro-mask)" />

            {/* the solid name: rises in like one more greeting, grows, then melts into the holes */}
            <motion.g
              fill="var(--bg)"
              style={around(layout.cx, layout.cy)}
              initial={{ scale: NAME_START_SCALE, opacity: 0, y: 40 }}
              animate={{
                ...grow.animate,
                opacity: nameShown && phase !== "holes" && !diving ? 1 : 0,
                y: nameShown ? 0 : 40,
              }}
              transition={{
                ...grow.transition,
                opacity: { duration: phase === "holes" ? 0.35 : 0.45, ease: EASE_OUT },
                y: { duration: 0.55, ease: EASE_OUT },
              }}
            >
              {name("var(--spark)")}
            </motion.g>
          </>
        )}
        {!layout && <rect width="100%" height="100%" fill="var(--fg)" />}
      </svg>

      {/* echoes: every greeting that has passed lingers faintly around the edges */}
      <div className="pointer-events-none absolute inset-0 text-bg" aria-hidden>
        <AnimatePresence>
        {GREETINGS.slice(0, i).map((g, j) => {
          if (j < i - ECHO_SLOTS.length) return null;
          const slot = ECHO_SLOTS[j % ECHO_SLOTS.length];
          return (
            <motion.div
              key={j}
              className="absolute whitespace-nowrap"
              style={{ left: `${slot.x}%`, top: `${slot.y}%`, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <motion.span
                className={`block font-display font-medium tracking-tight ${slot.size}`}
                initial={{ opacity: 0, y: 14, scale: 0.9 }}
                animate={{ opacity: greeting ? 0.16 : 0, y: greeting ? 0 : -14, scale: 1 }}
                transition={{ duration: greeting ? 0.6 : 0.4, ease: EASE_OUT }}
              >
                {g.word}
              </motion.span>
            </motion.div>
          );
        })}
        </AnimatePresence>
      </div>

      {/* greetings */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-bg">
        <div className="relative h-[1.3em] w-full text-5xl md:text-7xl">
          <AnimatePresence initial={false}>
            {greeting && (
              <motion.div
                key={i}
                className="absolute inset-0 flex items-center justify-center gap-4 font-display font-semibold tracking-tight"
                initial={{ y: "45%", opacity: 0, filter: "blur(8px)" }}
                animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                exit={{ y: "-45%", opacity: 0, filter: "blur(8px)" }}
                transition={{ duration: Math.min(0.45, Math.max(0.2, DURATIONS[i] / 1000)), ease: EASE_OUT }}
              >
                <span className="inline-block h-3 w-3 shrink-0 rounded-full bg-spark md:h-4 md:w-4" />
                {GREETINGS[i].word}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative mt-4 h-4 w-full font-mono text-[11px] uppercase tracking-[0.25em]">
          <AnimatePresence initial={false}>
            {greeting && (
              <motion.span
                key={i}
                className="absolute inset-0 flex justify-center opacity-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {GREETINGS[i].lang}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* footer line: name, progress, coordinates */}
      <motion.div
        className="absolute inset-x-0 bottom-8 flex items-center gap-6 px-6 font-mono text-[11px] uppercase tracking-[0.25em] text-bg md:px-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "greet" || phase === "name" ? 0.6 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="hidden sm:inline">{site.name}</span>
        <span className="relative h-px flex-1 bg-bg/25">
          <motion.span
            className="absolute inset-0 origin-left bg-spark"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: nameShown ? 1 : (i + 1) / (GREETINGS.length + 1) }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          />
        </span>
        <span>{site.coords}</span>
      </motion.div>
    </motion.div>
  );
}

