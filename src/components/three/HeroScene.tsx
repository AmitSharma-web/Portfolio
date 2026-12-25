"use client";

import dynamic from "next/dynamic";

/** three.js only runs in the browser, so the scene is loaded client-side only. */
export const HeroScene = dynamic(() => import("./Mountains"), {
  ssr: false,
  loading: () => null,
});
