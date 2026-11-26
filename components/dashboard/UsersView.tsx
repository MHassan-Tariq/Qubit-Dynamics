"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, SearchX, Trash2, X } from "lucide-react";
import type { User } from "@/lib/types";
import { EMPTY_FILTERS, ROLES, STATUSES, filterUsers, hasActiveFilters, type UserFilters } from "@/lib/users";
import { formatDate } from "@/lib/metrics";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { RoleBadge, StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "./Avatar";
import { UserFormModal } from "./UserFormModal";
import { useDashboard } from "./DashboardProvider";

type Dialog = { kind: "add" } | { kind: "edit"; user: User } | { kind: "delete"; user: User } | null;

const select =
  "h-11 rounded-xl border border-line bg-surface px-3 text-sm outline-none transition focus:border-qubit-600 focus:ring-4 focus:ring-qubit-600/10";

function ConfirmDelete({ user, onConfirm, onClose }: { user: User; onConfirm: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal role="alertdialog" title="Delete user?" description={`${user.name} will lose access immediately. You can undo this right after.`} onClose={onClose}>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            onClose();
          }}
        >
          {busy ? "Deleting…" : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}

export function UsersView() {
  const { users, loading, addUser, editUser, removeUser } = useDashboard();
  const [filters, setFilters] = useState<UserFilters>(EMPTY_FILTERS);
  const [dialog, setDialog] = useState<Dialog>(null);

  const visible = useMemo(() => filterUsers(users, filters), [users, filters]);
  const patch = (changes: Partial<UserFilters>) => setFilters((f) => ({ ...f, ...changes }));
  const close = () => setDialog(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Team members</h2>
          <p className="text-sm text-muted" aria-live="polite">
            {loading ? "Loading…" : `${visible.length} of ${users.length} users`}
          </p>
        </div>
        <Button onClick={() => setDialog({ kind: "add" })}>
          <Plus className="size-4" /> Add user
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search users"
            placeholder="Search by name or email"
            value={filters.query}
            onChange={(e) => patch({ query: e.target.value })}
            className={`${select} w-full pl-10`}
          />
        </div>
        <select aria-label="Role" value={filters.role} onChange={(e) => patch({ role: e.target.value as UserFilters["role"] })} className={select}>
          <option value="all">All roles</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select aria-label="Status" value={filters.status} onChange={(e) => patch({ status: e.target.value as UserFilters["status"] })} className={select}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {hasActiveFilters(filters) && (
          <Button variant="ghost" onClick={() => setFilters(EMPTY_FILTERS)} className="h-11">
            <X className="size-4" /> Reset filters
          </Button>
        )}
      </div>

      {loading ? (
        <div aria-busy="true" className="h-72 animate-pulse rounded-3xl bg-fg/5" />
      ) : visible.length === 0 ? (
        <div className="grid place-items-center rounded-3xl bg-surface px-6 py-16 text-center ring-1 ring-line">
          <SearchX className="size-8 text-muted" />
          <p className="mt-3 font-medium">No users match these filters</p>
          <p className="mt-1 text-sm text-muted">Try a different search term or clear the filters.</p>
          {hasActiveFilters(filters) && (
            <Button variant="secondary" size="sm" className="mt-5" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-surface ring-1 ring-line">
          <table className="block w-full text-left text-sm md:table">
            <thead className="sr-only md:table-header-group md:not-sr-only">
              <tr className="border-b border-line bg-paper/60 text-xs uppercase tracking-wider text-muted md:table-row">
                <th scope="col" className="px-5 py-3 font-medium">User</th>
                <th scope="col" className="px-3 py-3 font-medium">Role</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-3 py-3 font-medium">Joined</th>
                <th scope="col" className="px-3 py-3 font-medium">Last active</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-line md:table-row-group">
              {visible.map((u) => (
                <tr
                  key={u.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 p-4 transition hover:bg-qubit-50/50 md:table-row md:p-0"
                >
                  <td className="col-span-2 flex items-center gap-3 md:table-cell md:px-5 md:py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.name}</p>
                        <p className="truncate text-xs text-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="md:table-cell md:px-3">
                    <RoleBadge value={u.role} />
                  </td>
                  <td className="md:table-cell md:px-3">
                    <StatusBadge value={u.status} />
                  </td>
                  <td className="hidden text-muted md:table-cell md:px-3">{formatDate(u.joinedAt)}</td>
                  <td className="text-xs text-muted md:table-cell md:px-3 md:text-sm">
                    <span className="md:hidden">Active </span>
                    {formatDate(u.lastActive)}
                  </td>
                  <td className="justify-self-end md:table-cell md:px-5 md:text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${u.name}`}
                        onClick={() => setDialog({ kind: "edit", user: u })}
                        className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-fg/5 hover:text-fg"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${u.name}`}
                        onClick={() => setDialog({ kind: "delete", user: u })}
                        className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-danger-bg hover:text-danger"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === "add" && <UserFormModal existing={users} onSubmit={addUser} onClose={close} />}
      {dialog?.kind === "edit" && (
        <UserFormModal user={dialog.user} existing={users} onSubmit={(input) => editUser(dialog.user.id, input)} onClose={close} />
      )}
      {dialog?.kind === "delete" && <ConfirmDelete user={dialog.user} onConfirm={() => removeUser(dialog.user.id)} onClose={close} />}
    </div>
  );
}
