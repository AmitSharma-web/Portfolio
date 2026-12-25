"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** Images already shown once this visit skip the skeleton. */
const seen = new Set<string>();

/**
 * Skeleton Handoff: a placeholder shaped like the real content shimmers
 * while the image loads, then the two cross-fade in place.
 * The parent must be positioned and sized.
 */
export function SkeletonImage({
  src,
  alt,
  className = "",
  skeleton,
  ...rest
}: Omit<ImageProps, "src" | "onLoad" | "onError"> & { src: string; skeleton: React.ReactNode }) {
  const [ready, setReady] = useState(() => seen.has(src));
  const finish = () => {
    seen.add(src);
    setReady(true);
  };

  return (
    <>
      <Image
        {...rest}
        src={src}
        alt={alt}
        onLoad={finish}
        onError={finish}
        className={`transition-[opacity,scale] duration-700 ease-out ${ready ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"} ${className}`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${ready ? "opacity-0" : "skeleton opacity-100"}`}
      >
        {skeleton}
      </div>
    </>
  );
}
