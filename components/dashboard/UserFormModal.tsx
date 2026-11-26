"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { User, UserInput } from "@/lib/types";
import { ROLES, STATUSES } from "@/lib/users";
import { userSchema } from "@/lib/schemas";
import { ApiError } from "@/lib/api-error";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";

interface UserFormModalProps {
  /** Present when editing; omitted when adding. */
  user?: User;
  onSubmit: (input: UserInput) => Promise<unknown>;
  onClose: () => void;
}

export function UserFormModal({ user, onSubmit, onClose }: UserFormModalProps) {
  const editing = Boolean(user);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserInput>({
    resolver: yupResolver(userSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "", role: user?.role ?? "Viewer", status: user?.status ?? "Invited" },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      // Server-side errors (e.g. duplicate email) land on the matching field.
      if (err instanceof ApiError && err.fieldErrors) {
        for (const [field, message] of Object.entries(err.fieldErrors)) setError(field as keyof UserInput, { message });
      } else {
        setError("root", { message: err instanceof ApiError ? err.message : "Couldn't save. Please try again." });
      }
    }
  });

  return (
    <Modal
      title={editing ? "Edit user" : "Add user"}
      description={editing ? "Update details, role or access status." : "They'll get an invite email once created."}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Full name" autoComplete="off" error={errors.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="off" error={errors.email?.message} {...register("email")} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Role" options={ROLES} {...register("role")} />
          <SelectField label="Status" options={STATUSES} {...register("status")} />
        </div>
        {errors.root?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create user"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
