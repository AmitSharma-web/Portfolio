"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/lib/data";

/** Room the menu needs before it flips to open upwards. */
const MENU_SPACE = 200;

const ITEM =
  "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm outline-none transition-colors hover:bg-fg/10 focus-visible:bg-fg/10";

/**
 * Origin-Aware Menu: grows out of the button that opened it. It opens
 * down or up depending on the space available, and its scale origin moves
 * to match, so it always appears to come from the trigger.
 */
export function ProjectMenu({
  p,
  open,
  onOpenChange,
}: {
  p: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState({ up: false, inset: 24 });
  const [copied, setCopied] = useState(false);
  const link = p.live ?? p.code;

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) onOpenChange(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open, onOpenChange]);

  // "Copied" stays up briefly, then the menu puts itself away
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => {
      setCopied(false);
      onOpenChange(false);
    }, 900);
    return () => clearTimeout(id);
  }, [copied, onOpenChange]);

  if (!link) return null;

  const toggle = () => {
    const r = trigger.current?.getBoundingClientRect();
    if (r) setFrom({ up: window.innerHeight - r.bottom < MENU_SPACE, inset: r.width / 2 });
    onOpenChange(!open);
  };

  const copy = () => {
    navigator.clipboard.writeText(link).then(
      () => setCopied(true),
      () => onOpenChange(false),
    );
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onOpenChange(false);
      trigger.current?.focus({ preventScroll: true });
      return;
    }
    if (e.key === "Tab") {
      onOpenChange(false);
      return;
    }
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    items[(to + items.length) % items.length]?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} data-quiet className="relative z-10">
      <button
        ref={trigger}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Links for ${p.title}`}
        className={`flex h-10 items-center gap-2 rounded-full border px-4 transition-colors active:scale-95 ${
          open ? "border-fg bg-fg text-bg" : "border-line text-fg hover:border-fg/40"
        }`}
      >
        Links
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <path d="m5 9 7 7 7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            role="menu"
            aria-label={`${p.title} links`}
            onKeyDown={onKeyDown}
            className={`absolute right-0 w-52 rounded-2xl border border-line bg-surface p-1.5 font-sans text-fg shadow-xl shadow-black/15 ${
              from.up ? "bottom-full mb-2" : "top-full mt-2"
            }`}
            style={{ transformOrigin: `calc(100% - ${from.inset}px) ${from.up ? "100%" : "0%"}` }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.14 } }}
            transition={{ type: "spring", stiffness: 420, damping: 27 }}
          >
            {p.live && (
              <a role="menuitem" href={p.live} target="_blank" rel="noreferrer" onClick={() => onOpenChange(false)} className={ITEM}>
                Visit live site <span aria-hidden>↗</span>
              </a>
            )}
            {p.code && (
              <a role="menuitem" href={p.code} target="_blank" rel="noreferrer" onClick={() => onOpenChange(false)} className={ITEM}>
                View source code <span aria-hidden>↗</span>
              </a>
            )}
            <button role="menuitem" type="button" onClick={copy} className={ITEM}>
              {copied ? "Link copied" : "Copy link"}
              {copied && <span className="text-accent" aria-hidden>✓</span>}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
