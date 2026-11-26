"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { Preferences, Profile } from "@/lib/types";
import { BIO_MAX, validateProfile } from "@/lib/profile";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Card } from "@/components/ui/Card";
import { Avatar, AVATAR_COLORS } from "./Avatar";
import { useDashboard } from "./DashboardProvider";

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

function ProfileForm() {
  const { profile, saveProfile } = useDashboard();
  const [values, setValues] = useState<Profile>(profile);
  const [errors, setErrors] = useState<ReturnType<typeof validateProfile>>({});
  const [saving, setSaving] = useState(false);
  const color = values.avatarColor ?? AVATAR_COLORS[0];
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setValues((p) => ({ ...p, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateProfile(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    await saveProfile(values);
    setSaving(false);
  }

  return (
    <SettingsCard title="Profile" description="How you appear to teammates across the workspace.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="flex items-center gap-5">
          <Avatar name={values.name} color={color} size="lg" />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Avatar color</legend>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" name="avatar-color" value={c} checked={color === c} onChange={() => set("avatarColor", c)} className="peer sr-only" aria-label={`Avatar color ${c}`} />
                  <span className="block size-7 rounded-full ring-2 ring-transparent ring-offset-2 transition peer-checked:ring-fg peer-focus-visible:ring-qubit-600" style={{ backgroundColor: c }} />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
          <TextField label="Email" type="email" value={values.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
        </div>
        <TextField label="Role" value={values.role} onChange={(e) => set("role", e.target.value)} />
        <TextAreaField label="Bio" value={values.bio} onChange={(e) => set("bio", e.target.value)} error={errors.bio} hint={`${values.bio.length}/${BIO_MAX} characters`} />
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

function PreferencesForm() {
  const { preferences, savePreferences } = useDashboard();
  const [values, setValues] = useState<Preferences>(preferences);
  const [nameError, setNameError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const toggle = (k: keyof Omit<Preferences, "workspaceName">) => (v: boolean) => setValues((p) => ({ ...p, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!values.workspaceName.trim()) {
      setNameError("Workspace name is required.");
      return;
    }
    setNameError(undefined);
    setSaving(true);
    await savePreferences(values);
    setSaving(false);
  }

  return (
    <SettingsCard title="Workspace & preferences" description="Notifications and security for this workspace.">
      <form onSubmit={submit} noValidate>
        <TextField label="Workspace name" value={values.workspaceName} onChange={(e) => setValues((p) => ({ ...p, workspaceName: e.target.value }))} error={nameError} />
        <div className="mt-4 divide-y divide-line">
          <Switch label="Weekly digest" description="A Monday summary of revenue and churn." checked={values.weeklyDigest} onChange={toggle("weeklyDigest")} />
          <Switch label="Alert emails" description="Get emailed when a workflow alert fires." checked={values.alertEmails} onChange={toggle("alertEmails")} />
          <Switch label="Product updates" description="Occasional news about new features." checked={values.productUpdates} onChange={toggle("productUpdates")} />
          <Switch label="Two-factor authentication" description="Require a second step when signing in." checked={values.twoFactor} onChange={toggle("twoFactor")} />
        </div>
        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

export function SettingsView() {
  const { loading } = useDashboard();
  if (loading) return <div aria-busy="true" className="mx-auto h-96 max-w-3xl animate-pulse rounded-3xl bg-fg/5" />;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ProfileForm />
      <PreferencesForm />
    </div>
  );
}
