import type { UserStatus } from "@/lib/types";

const status: Record<UserStatus, { cls: string; dot: string }> = {
  Active: { cls: "bg-success-bg text-success", dot: "bg-success" },
  Invited: { cls: "bg-warning-bg text-warning", dot: "bg-warning" },
  Suspended: { cls: "bg-danger-bg text-danger", dot: "bg-danger" },
};

export function StatusBadge({ value }: { value: UserStatus }) {
  const s = status[value];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${s.cls}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {value}
    </span>
  );
}

export function RoleBadge({ value }: { value: string }) {
  return <span className="inline-flex rounded-md bg-fg/5 px-2 py-1 text-xs font-medium text-fg/80">{value}</span>;
}
