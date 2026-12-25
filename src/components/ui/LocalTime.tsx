"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/lib/data";

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: site.timezone,
});

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
};

/** Live clock in Amit's timezone (IST). */
export function LocalTime() {
  const time = useSyncExternalStore(subscribe, () => fmt.format(Date.now()), () => "--:--");
  return <span className="tabular-nums">{time}</span>;
}
