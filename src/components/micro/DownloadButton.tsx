"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";

/** Fetch a file, reporting 0…1 as it arrives. */
async function fetchFile(url: string, onProgress: (p: number) => void) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Download failed: ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts: BlobPart[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value as BlobPart);
    got += value.byteLength;
    // without a known size, hold short of full until it has really finished
    onProgress(total ? Math.min(got / total, 1) : 0.8);
  }
  return new Blob(parts, { type: res.headers.get("content-type") ?? "application/octet-stream" });
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Button to Progress: the button flattens into a progress bar that tracks
 * the real download, then rounds up into a tick and becomes a button again.
 * It stays a plain download link if JavaScript or the request fails.
 */
export function DownloadButton({
  href,
  label,
  width = 196,
  height = 56,
  className = "",
}: {
  href: string;
  label: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const progress = useMotionValue(0);

  useEffect(() => {
    if (phase !== "done") return;
    const id = setTimeout(() => setPhase("idle"), 1800);
    return () => clearTimeout(id);
  }, [phase]);

  const start = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (phase !== "idle") return;
    progress.set(0);
    setPhase("loading");
    fetchFile(href, (p) => animate(progress, p, { duration: 0.5, ease: "easeOut" }))
      .then((blob) => {
        save(blob, href.split("/").pop() ?? "download");
        animate(progress, 1, { duration: 0.6, ease: "easeInOut", onComplete: () => setPhase("done") });
      })
      .catch(() => {
        setPhase("idle");
        window.location.assign(href);
      });
  };

  const tone = {
    idle: "jelly-hover bg-fg text-bg hover:bg-accent hover:text-on-accent",
    loading: "bg-fg/15",
    done: "bg-accent text-on-accent",
  }[phase];

  return (
    // the outer box keeps its size, so nothing around the button moves
    <span data-quiet className={`relative inline-flex items-center justify-center ${className}`} style={{ width, height }}>
      <motion.a
        href={href}
        download
        onClick={start}
        aria-label={label}
        aria-busy={phase === "loading"}
        initial={false}
        animate={{
          width: phase === "done" ? height : width,
          height: phase === "loading" ? Math.round(height / 5) : height,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
        className={`relative flex items-center justify-center overflow-hidden rounded-full transition-colors duration-300 ${tone}`}
      >
        {phase === "loading" && (
          <motion.span className="absolute inset-0 origin-left bg-spark" style={{ scaleX: progress }} />
        )}
        <AnimatePresence mode="wait" initial={false}>
          {phase === "idle" && (
            <motion.span
              key="label"
              className="flex items-center gap-3 whitespace-nowrap"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
            >
              {label}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
              </svg>
            </motion.span>
          )}
          {phase === "done" && (
            <motion.svg key="tick" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" exit={{ opacity: 0, transition: { duration: 0.1 } }} aria-hidden>
              <motion.path d="m5 13 4.5 4.5L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.12 }} />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.a>
      <span role="status" className="sr-only">
        {phase === "loading" ? "Downloading" : phase === "done" ? "Download complete" : ""}
      </span>
    </span>
  );
}
