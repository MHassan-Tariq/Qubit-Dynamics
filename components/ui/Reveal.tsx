"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** "bare" skips the fade/rise and only exposes data-visible so descendants (.draw-x, .pop-in) can animate. */
  variant?: "fade" | "bare";
  /** Fraction of the element that must be on screen before it counts as "in view". */
  threshold?: number;
}

/** Fades content in once it scrolls into view. Renders visible when IntersectionObserver is unavailable. */
export function Reveal({ children, delay = 0, className = "", variant = "fade", threshold = 0.12 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      data-visible={visible}
      data-inview={variant === "bare" ? visible : undefined}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
      className={`${variant === "fade" ? "reveal " : ""}${className}`}
    >
      {children}
    </div>
  );
}
