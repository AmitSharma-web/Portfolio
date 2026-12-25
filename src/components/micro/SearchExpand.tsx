"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";

/**
 * Search Expand: a round icon button that opens into a search field.
 * Closes itself when left empty; Escape clears and closes it.
 */
export function SearchExpand({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = expanded || value !== "";

  return (
    <motion.div
      role="search"
      data-quiet
      initial={false}
      animate={{ width: open ? 260 : 44 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={`flex h-11 max-w-full items-center overflow-clip rounded-full border transition-colors duration-300 ${
        open ? "border-fg/40 bg-surface" : "border-line hover:border-fg/40"
      }`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        onChange("");
        setExpanded(false);
        trigger.current?.focus({ preventScroll: true });
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => {
          setExpanded(true);
          input.current?.focus({ preventScroll: true });
        }}
        className="flex h-full w-[42px] shrink-0 items-center justify-center rounded-full"
      >
        <motion.svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          animate={{ rotate: open ? 90 : 0, scale: open ? 0.88 : 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </motion.svg>
      </button>

      <input
        ref={input}
        type="text"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        className={`min-w-0 flex-1 bg-transparent text-base outline-none transition-opacity duration-300 placeholder:text-muted md:text-sm ${
          open ? "opacity-100 delay-100" : "opacity-0"
        }`}
      />

      {value !== "" && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            input.current?.focus({ preventScroll: true });
          }}
          className="flex h-full w-10 shrink-0 items-center justify-center text-muted transition-colors hover:text-fg"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </motion.div>
  );
}
