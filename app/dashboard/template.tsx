// A template re-mounts on every navigation, so each dashboard page fades and rises in.
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-rise">{children}</div>;
}
