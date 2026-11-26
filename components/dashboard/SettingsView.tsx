"use client";

import { useId, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { Preferences, Profile } from "@/lib/types";
import { BIO_MAX } from "@/lib/profile";
import { preferencesSchema, profileSchema } from "@/lib/schemas";
import { useSavePreferences, useSaveProfile, useSettings } from "@/lib/queries";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Avatar, AVATAR_COLORS } from "./Avatar";
import { stagger } from "@/lib/motion";

function SettingsCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card as="section" padding="lg">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="mb-6 mt-1 text-sm text-muted">{description}</p>
      {children}
    </Card>
  );
}

function Switch({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p id={id} className="text-sm font-medium">
          {label}
        </p>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-qubit-600" : "bg-fg/20"}`}
      >
        <span className={`absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

function ProfileForm({ initial }: { initial: Profile }) {
  const save = useSaveProfile();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<Profile>({ resolver: yupResolver(profileSchema), defaultValues: initial });
  const [name, bio, color = AVATAR_COLORS[0]] = useWatch({ control, name: ["name", "bio", "avatarColor"] });

  return (
    <SettingsCard title="Profile" description="How you appear to teammates across the workspace.">
      <form onSubmit={handleSubmit((values) => save.mutateAsync(values).catch(() => undefined))} noValidate className="space-y-5">
        <div className="flex items-center gap-5">
          <Avatar name={name} color={color} size="lg" />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Avatar color</legend>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" value={c} aria-label={`Avatar color ${c}`} className="peer sr-only" {...register("avatarColor")} />
                  <span className="block size-7 rounded-full ring-2 ring-transparent ring-offset-2 transition peer-checked:ring-fg peer-focus-visible:ring-qubit-600" style={{ backgroundColor: c }} />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" error={errors.name?.message} {...register("name")} />
          <TextField label="Email" type="email" error={errors.email?.message} {...register("email")} />
        </div>
        <TextField label="Role" {...register("role")} />
        <TextAreaField label="Bio" error={errors.bio?.message} hint={`${bio?.length ?? 0}/${BIO_MAX} characters`} {...register("bio")} />
        <div className="flex justify-end">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

type SwitchKey = Exclude<keyof Preferences, "workspaceName">;
const SWITCHES: { key: SwitchKey; label: string; description: string }[] = [
  { key: "weeklyDigest", label: "Weekly digest", description: "A Monday summary of revenue and churn." },
  { key: "alertEmails", label: "Alert emails", description: "Get emailed when a workflow alert fires." },
  { key: "productUpdates", label: "Product updates", description: "Occasional news about new features." },
  { key: "twoFactor", label: "Two-factor authentication", description: "Require a second step when signing in." },
];

function PreferencesForm({ initial }: { initial: Preferences }) {
  const save = useSavePreferences();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Preferences>({ resolver: yupResolver(preferencesSchema), defaultValues: initial });

  return (
    <SettingsCard title="Workspace & preferences" description="Notifications and security for this workspace.">
      <form onSubmit={handleSubmit((values) => save.mutateAsync(values).catch(() => undefined))} noValidate>
        <TextField label="Workspace name" error={errors.workspaceName?.message} {...register("workspaceName")} />
        <div className="mt-4 divide-y divide-line">
          {SWITCHES.map(({ key, label, description }) => (
            <Controller key={key} name={key} control={control} render={({ field }) => <Switch label={label} description={description} checked={field.value} onChange={field.onChange} />} />
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

export function SettingsView() {
  const { data, isPending, isError, refetch } = useSettings();
  if (isError) {
    return (
      <Card padding="lg" className="mx-auto max-w-3xl text-center">
        <p className="font-medium">Couldn&apos;t load your settings</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </Card>
    );
  }
  if (isPending) return <div aria-busy="true" className="mx-auto h-96 max-w-3xl animate-pulse rounded-3xl bg-fg/5" />;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div style={stagger(0)} className="animate-rise">
        <ProfileForm initial={data.profile} />
      </div>
      <div style={stagger(1, 120)} className="animate-rise">
        <PreferencesForm initial={data.preferences} />
      </div>
    </div>
  );
}
