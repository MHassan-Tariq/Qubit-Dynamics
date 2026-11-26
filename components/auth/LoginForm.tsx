"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import * as api from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { DEMO_EMAIL, DEMO_PASSWORD, safeRedirectPath, validateLogin } from "@/lib/auth-validation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { AuthShell } from "./AuthShell";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<ReturnType<typeof validateLogin>>({});
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    setFormError(undefined);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await api.login(values);
      router.push(safeRedirectPath(next));
      router.refresh();
    } catch (err) {
      setBusy(false);
      setFormError(err instanceof ApiError ? err.message : "Couldn't log in. Please try again.");
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your Qubit Dynamics workspace."
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-medium text-qubit-600 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" value={values.email} onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))} error={errors.email} />
        <PasswordField label="Password" autoComplete="current-password" value={values.password} onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))} error={errors.password} />
        {formError && (
          <p role="alert" className="rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-line p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="size-4 text-qubit-600" /> Just exploring?
        </p>
        <p className="mt-1 text-sm text-muted">
          Use the demo account: <span className="font-mono text-xs text-fg">{DEMO_EMAIL}</span>
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-3"
          onClick={() => {
            setValues({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
            setErrors({});
            setFormError(undefined);
          }}
        >
          Use demo account
        </Button>
      </div>
    </AuthShell>
  );
}
