"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

/** Runs in <head> before paint so there is never a flash of the wrong theme. */
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.classList.add(t);d.style.colorScheme=t}catch(e){}})()`;

const read = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};

export function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, read, () => "light");
}

function apply(theme: Theme) {
  const d = document.documentElement;
  d.classList.remove("light", "dark");
  d.classList.add(theme);
  d.style.colorScheme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

/** Switch theme with a circular wipe that grows from the click point. */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = read() === "dark" ? "light" : "dark";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.startViewTransition || reduce || !origin) {
    apply(next);
    return;
  }

  const { x, y } = origin;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => apply(next));
  t.ready
    .then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      {
        duration: 900,
        easing: "cubic-bezier(0.76, 0, 0.24, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
    })
    .catch(() => {});
}

/** Reads a CSS custom property from :root. */
export function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
