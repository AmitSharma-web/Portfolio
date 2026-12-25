"use client";

/** Freeze page scrolling while an intro plays. */
export function lockScroll() {
  document.documentElement.style.overflow = "hidden";
}

/**
 * Hand the page over: unlock scroll, start Lenis and tell the rest of
 * the site (hero reveal, nav, 3D scene) that the intro is finished.
 * Safe to call more than once.
 */
export function finishIntro() {
  const d = document.documentElement;
  if (d.dataset.loaded) return;
  d.style.overflow = "";
  d.dataset.loaded = "1";
  window.__lenis?.start();
  window.dispatchEvent(new Event("preloader:done"));
}

/** Run steps on a timeline (ms); returns a cleanup that cancels them all. */
export function timeline(steps: [number, () => void][]) {
  const ids = steps.map(([t, fn]) => setTimeout(fn, t));
  return () => ids.forEach(clearTimeout);
}

/** Forget that the intro was seen and reload from the top, so it plays in full. */
export function replayIntro() {
  try {
    sessionStorage.removeItem("intro-seen");
  } catch {}
  window.__lenis?.scrollTo(0, { immediate: true });
  window.scrollTo(0, 0);
  // replace() with the bare path drops any #section that would scroll back down
  window.location.replace(window.location.pathname);
}
