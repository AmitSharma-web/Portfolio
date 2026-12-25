"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  window.addEventListener("preloader:done", cb);
  return () => window.removeEventListener("preloader:done", cb);
};

/** True once the preloader has finished (or immediately if it already has). */
export function useLoaded() {
  return useSyncExternalStore(
    subscribe,
    () => !!document.documentElement.dataset.loaded,
    () => false,
  );
}
