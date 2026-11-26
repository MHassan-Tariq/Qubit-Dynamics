"use client";

import { useState } from "react";
import { Pencil, Plus, Search, SearchX, Trash2, X } from "lucide-react";
import type { User } from "@/lib/types";
import { DEFAULT_PAGE_SIZE, ROLES, STATUSES, hasActiveFilters, type UserFilters } from "@/lib/users";
import { formatDate } from "@/lib/metrics";
import { useCreateUser, useDeleteUser, useUpdateUser, useUsersPage } from "@/lib/queries";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { stagger } from "@/lib/motion";
import { Pagination } from "@/components/ui/Pagination";
import { RoleBadge, StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "./Avatar";
import { UserFormModal } from "./UserFormModal";

const SEARCH_DEBOUNCE_MS = 300;

type Dialog = { kind: "add" } | { kind: "edit"; user: User } | { kind: "delete"; user: User } | null;

const searchInput =
  "h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3.5 text-sm outline-none transition placeholder:text-muted/70 focus:border-qubit-600 focus:ring-4 focus:ring-qubit-600/10";

function ConfirmDelete({ user, onClose }: { user: User; onClose: () => void }) {
  const remove = useDeleteUser();
  return (
    <Modal role="alertdialog" title="Delete user?" description={`${user.name} will lose access immediately. You can undo this right after.`} onClose={onClose}>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={remove.isPending}
          onClick={async () => {
            await remove.mutateAsync(user).catch(() => undefined);
            onClose();
          }}
        >
          {remove.isPending ? "Deleting…" : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}

export function UsersView() {
  // Search box text updates instantly; the API only sees it after the user pauses typing.
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const [role, setRole] = useState<UserFilters["role"]>("all");
  const [status, setStatus] = useState<UserFilters["status"]>("all");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [dialog, setDialog] = useState<Dialog>(null);

  // The requested page belongs to the filters it was chosen under; changing any filter falls back to page 1
  // without an extra request (no effect needed).
  const filterKey = `${debouncedSearch}|${role}|${status}|${pageSize}`;
  const [pageState, setPageState] = useState({ page: 1, key: filterKey });
  const requestedPage = pageState.key === filterKey ? pageState.page : 1;
  const goToPage = (page: number) => setPageState({ page, key: filterKey });

  const filters: UserFilters = { query: debouncedSearch, role, status };
  const { data, isPending, isError, isPlaceholderData, refetch } = useUsersPage({ ...filters, page: requestedPage, pageSize });
  const create = useCreateUser();
  const update = useUpdateUser();
  const close = () => setDialog(null);

  const uiFilters: UserFilters = { query: search, role, status };
  const reset = () => {
    setSearch("");
    setRole("all");
    setStatus("all");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Team members</h2>
          <p className="text-sm text-muted">{data ? `${data.total} ${data.total === 1 ? "user" : "users"}` : "Loading…"}</p>
        </div>
        <Button onClick={() => setDialog({ kind: "add" })}>
          <Plus className="size-4" /> Add user
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search users"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={searchInput}
          />
        </div>
        <Select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value as UserFilters["role"])} wrapperClassName="sm:w-44">
          <option value="all">All roles</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </Select>
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as UserFilters["status"])} wrapperClassName="sm:w-48">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        {hasActiveFilters(uiFilters) && (
          <Button variant="ghost" onClick={reset} className="h-11">
            <X className="size-4" /> Reset filters
          </Button>
        )}
      </div>

      {isError ? (
        <Card padding="none" className="grid place-items-center px-6 py-14 text-center">
          <p className="font-medium">Couldn&apos;t load users</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      ) : isPending ? (
        <div aria-busy="true" className="h-72 animate-pulse rounded-3xl bg-fg/5" />
      ) : data.total === 0 ? (
        <Card padding="none" className="grid place-items-center px-6 py-16 text-center">
          <SearchX className="size-8 text-muted" />
          <p className="mt-3 font-medium">No users match these filters</p>
          <p className="mt-1 text-sm text-muted">Try a different search term or clear the filters.</p>
          {hasActiveFilters(uiFilters) && (
            <Button variant="secondary" size="sm" className="mt-5" onClick={reset}>
              Clear filters
            </Button>
          )}
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          {/* Header stays put (sticky); only the rows scroll inside this box. Pagination sits outside it. */}
          <div aria-busy={isPlaceholderData} className={`max-h-[min(62vh,34rem)] overflow-y-auto transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
            <table className="block w-full text-left text-sm md:table">
              <thead className="sr-only md:table-header-group md:not-sr-only">
                <tr className="text-xs uppercase tracking-wider text-muted md:table-row">
                  {[
                    ["User", "px-5"],
                    ["Role", "px-3"],
                    ["Status", "px-3"],
                    ["Joined", "px-3"],
                    ["Last active", "px-3"],
                    ["Actions", "px-5 text-right"],
                  ].map(([label, cls]) => (
                    <th key={label} scope="col" className={`sticky top-0 z-10 border-b border-line bg-paper py-3.5 font-medium ${cls}`}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="block divide-y divide-line md:table-row-group">
                {data.items.map((u, i) => (
                  <tr key={u.id} style={stagger(i, 35)} className="grid animate-rise grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 p-4 transition-colors hover:bg-qubit-50/50 md:table-row md:p-0">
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
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            totalPages={data.totalPages}
            onPageChange={goToPage}
            onPageSizeChange={(size) => setPageSize(size)}
          />
        </Card>
      )}

      {dialog?.kind === "add" && <UserFormModal onSubmit={(input) => create.mutateAsync(input)} onClose={close} />}
      {dialog?.kind === "edit" && (
        <UserFormModal user={dialog.user} onSubmit={(input) => update.mutateAsync({ id: dialog.user.id, input })} onClose={close} />
      )}
      {dialog?.kind === "delete" && <ConfirmDelete user={dialog.user} onClose={close} />}
    </div>
  );
}
