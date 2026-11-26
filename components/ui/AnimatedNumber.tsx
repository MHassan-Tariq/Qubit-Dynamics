"use client";

import { useLayoutEffect, useRef } from "react";

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  /** ms */
  duration?: number;
  className?: string;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Counts up from 0 on first mount, then tweens between values when `value` changes.
 * The server HTML and the DOM text always hold the final value, so tests, screen readers,
 * crawlers and reduced-motion users see the real number; the tween only rewrites the text node in the browser.
 */
export function AnimatedNumber({ value, format = (n) => String(Math.round(n)), duration = 900, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const formatRef = useRef(format);
  useLayoutEffect(() => {
    formatRef.current = format;
  });

  useLayoutEffect(() => {
    const text = ref.current?.firstChild;
    const canAnimate = typeof window !== "undefined" && typeof window.matchMedia === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!text || !canAnimate) {
      shown.current = value;
      return;
    }
    const from = shown.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const current = from + (value - from) * easeOutCubic(t);
      shown.current = current;
      text.nodeValue = formatRef.current(t === 1 ? value : current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    text.nodeValue = formatRef.current(from);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
