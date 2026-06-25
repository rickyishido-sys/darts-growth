"use client";

import { useEffect, useRef, useState } from "react";

/** Animates a number from 0 to `value` once it mounts / changes. */
export function useCountUp(value: number | null, duration = 1100, digits = 2) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    if (value === null || Number.isNaN(value)) {
      setDisplay(0);
      return;
    }
    const from = fromRef.current;
    const to = value;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (t < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value, duration]);

  const text =
    value === null ? "—" : display.toFixed(digits);
  return text;
}
