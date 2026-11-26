import Link from "next/link";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="9" fill="var(--color-qubit-600)" />
      <circle cx="16" cy="15" r="7" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M18.5 18.5 24 24" stroke="var(--color-volt)" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  tone?: "dark" | "light";
  className?: string;
}

export function Logo({ href = "/", tone = "dark", className = "" }: LogoProps) {
  return (
    <Link href={href} aria-label="Qubit Dynamics home" className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      <LogoMark />
      <span className={`text-[17px] leading-none ${tone === "light" ? "text-white" : "text-fg"}`}>
        Qubit<span className={tone === "light" ? "text-white/60" : "text-muted"}> Dynamics</span>
      </span>
    </Link>
  );
}
