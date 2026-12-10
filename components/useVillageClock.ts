"use client";

import { useEffect, useState } from "react";

// Keep the first render stable on cached pages. Refresh when returning to a
// background tab and on each minute boundary, including local midnight.
export function useVillageClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timer);
      const current = new Date();
      setNow(current);
      timer = setTimeout(tick, 60_000 - (current.getTime() % 60_000));
    }
    const frame = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return now;
}
