import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

interface SelectProps extends ComponentProps<"select"> {
  /** Classes for the wrapper (use for width). */
  wrapperClassName?: string;
}

/** Native select with a custom chevron, so the arrow has proper breathing room on every browser. */
export function Select({ wrapperClassName = "", className = "", children, ...rest }: SelectProps) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <select
        className={`h-11 w-full appearance-none rounded-xl border border-line bg-surface pl-3.5 pr-10 text-sm text-fg outline-none transition focus:border-qubit-600 focus:ring-4 focus:ring-qubit-600/10 ${className}`}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
    </div>
  );
}
