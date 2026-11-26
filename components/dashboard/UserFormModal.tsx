"use client";

import { useState, type FormEvent } from "react";
import type { User, UserInput } from "@/lib/types";
import { ROLES, STATUSES, validateUserInput, type FieldErrors } from "@/lib/users";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";

interface UserFormModalProps {
  /** Present when editing; omitted when adding. */
  user?: User;
  existing: User[];
  onSubmit: (input: UserInput) => Promise<void>;
  onClose: () => void;
}

export function UserFormModal({ user, existing, onSubmit, onClose }: UserFormModalProps) {
  const editing = Boolean(user);
  const [values, setValues] = useState<UserInput>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user?.role ?? "Viewer",
    status: user?.status ?? "Invited",
  });
  const [errors, setErrors] = useState<FieldErrors<"name" | "email">>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string>();

  const set = <K extends keyof UserInput>(key: K, value: UserInput[K]) => setValues((v) => ({ ...v, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateUserInput(values, existing, user?.id);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    setFormError(undefined);
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setSaving(false);
      if (err instanceof ApiError && err.fieldErrors) setErrors(err.fieldErrors);
      else setFormError(err instanceof ApiError ? err.message : "Couldn't save. Please try again.");
    }
  }

  return (
    <Modal
      title={editing ? "Edit user" : "Add user"}
      description={editing ? "Update details, role or access status." : "They'll get an invite email once created."}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField label="Full name" value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} autoComplete="off" />
        <TextField label="Email" type="email" value={values.email} onChange={(e) => set("email", e.target.value)} error={errors.email} autoComplete="off" />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Role" options={ROLES} value={values.role} onChange={(e) => set("role", e.target.value as UserInput["role"])} />
          <SelectField label="Status" options={STATUSES} value={values.status} onChange={(e) => set("status", e.target.value as UserInput["status"])} />
        </div>
        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create user"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
