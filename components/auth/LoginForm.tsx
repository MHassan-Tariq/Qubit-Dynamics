"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useLogin } from "@/lib/queries";
import { loginSchema } from "@/lib/schemas";
import { ApiError } from "@/lib/api-error";
import { DEMO_EMAIL, DEMO_PASSWORD, safeRedirectPath, type LoginInput } from "@/lib/auth-validation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { AuthShell } from "./AuthShell";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: yupResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const submit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      router.push(safeRedirectPath(next));
      router.refresh();
    } catch (err) {
      setError("root", { message: err instanceof ApiError ? err.message : "Couldn't log in. Please try again." });
    }
  });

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
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <PasswordField label="Password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
        {errors.root?.message && (
          <p role="alert" className="rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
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
            setValue("email", DEMO_EMAIL);
            setValue("password", DEMO_PASSWORD);
            clearErrors();
          }}
        >
          Use demo account
        </Button>
      </div>
    </AuthShell>
  );
}
