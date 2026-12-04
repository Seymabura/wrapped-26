"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export function StoryCounter({ value, className = "", durationMs = 1_200 }: { value: number; className?: string; durationMs?: number }) {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      setShown(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [durationMs, reducedMotion, value]);

  return <span className={className}>{(reducedMotion ? value : shown).toLocaleString("tr-TR")}</span>;
}
