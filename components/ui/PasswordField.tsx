"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  label: string;
  error?: string;
  hint?: string;
}

export function PasswordField({ label, error, hint, className = "", ...rest }: PasswordFieldProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  const [visible, setVisible] = useState(false);
  const message = error ?? hint;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-describedby={message ? msgId : undefined}
          aria-invalid={error ? true : undefined}
          className={`h-11 w-full rounded-xl border bg-surface pl-3.5 pr-11 text-sm text-fg outline-none transition placeholder:text-muted/70 focus:border-qubit-600 focus:ring-4 focus:ring-qubit-600/10 ${error ? "border-danger" : "border-line"} ${className}`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-fg/5 hover:text-fg"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {message && (
        <p id={msgId} className={`text-xs ${error ? "text-danger" : "text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
