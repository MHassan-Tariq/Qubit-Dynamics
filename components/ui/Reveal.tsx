"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** "bare" skips the fade/rise and only exposes data-visible so descendants (.draw-x, .pop-in) can animate. */
  variant?: "fade" | "bare";
}

/** Fades content in once it scrolls into view. Renders visible when IntersectionObserver is unavailable. */
export function Reveal({ children, delay = 0, className = "", variant = "fade" }: RevealProps) {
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
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
      className={`${variant === "fade" ? "reveal " : ""}${className}`}
    >
      {children}
    </div>
  );
}
