"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronsLeft, LayoutDashboard, LogOut, Menu, Settings, Users, X, type LucideIcon } from "lucide-react";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { Avatar } from "./Avatar";
import { stagger } from "@/lib/motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Toaster } from "./Toaster";
import { useLogout, useMe, useSettings } from "@/lib/queries";

interface NavItem {
  href: string;
  label: string;
  title: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", title: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/users", label: "Users", title: "User management", icon: Users },
  { href: "/dashboard/settings", label: "Profile & Settings", title: "Profile & settings", icon: Settings },
];

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon }, i) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            style={stagger(i, 70, 100)}
            className={`group relative flex animate-slide-in h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
              active ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white"
            } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
          >
            {active && <span className="absolute -left-3 top-2.5 h-6 w-1 rounded-r-full bg-volt" aria-hidden="true" />}
            <Icon className="size-[18px] shrink-0" />
            <span className={collapsed ? "lg:sr-only" : ""}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ collapsed, onNavigate, onCollapse }: { collapsed: boolean; onNavigate: () => void; onCollapse?: () => void }) {
  return (
    <div className="flex h-full flex-col p-3">
      <div className={`flex h-14 items-center ${collapsed ? "lg:justify-center" : "px-1"}`}>
        {collapsed ? (
          <>
            <span className="hidden lg:block">
              <LogoMark />
            </span>
            <Logo href="/dashboard" tone="light" className="lg:hidden" />
          </>
        ) : (
          <Logo href="/dashboard" tone="light" />
        )}
      </div>
      <div className="mt-4 flex-1">
        <NavLinks collapsed={collapsed} onNavigate={onNavigate} />
      </div>
      <div className="space-y-1 border-t border-white/10 pt-3">
        <Link
          href="/"
          title={collapsed ? "Back to landing page" : undefined}
          className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-white/55 transition hover:bg-white/5 hover:text-white ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
        >
          <ArrowLeft className="size-[18px] shrink-0" />
          <span className={collapsed ? "lg:sr-only" : ""}>Back to landing page</span>
        </Link>
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`hidden h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-white/55 transition hover:bg-white/5 hover:text-white lg:flex ${collapsed ? "justify-center px-0" : ""}`}
          >
            <ChevronsLeft className={`size-[18px] shrink-0 transition-transform ${collapsed ? "rotate-180" : ""}`} />
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { data: account } = useMe();
  const { data: settings } = useSettings();
  const logout = useLogout();
  const profile = settings?.profile;
  const displayName = account?.name ?? profile?.name ?? "";

  async function signOut() {
    await logout.mutateAsync().catch(() => undefined);
    router.push("/login");
    router.refresh();
  }
  const title = navItems.find((n) => n.href === pathname)?.title ?? "Dashboard";

  return (
    <div className="min-h-dvh bg-paper">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden bg-ink transition-[width] duration-300 lg:block ${collapsed ? "w-[76px]" : "w-64"}`}
      >
        <SidebarBody collapsed={collapsed} onNavigate={() => {}} onCollapse={() => setCollapsed((c) => !c)} />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade bg-ink/50" onClick={() => setDrawer(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-fade bg-ink" aria-label="Sidebar">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-4 grid size-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="size-5" />
            </button>
            <SidebarBody collapsed={false} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-paper/85 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label="Open sidebar"
              className="grid size-10 place-items-center rounded-full ring-1 ring-inset ring-line transition hover:ring-fg lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden text-right text-sm leading-tight sm:block">
              <p className="font-medium">{displayName}</p>
              <p className="text-xs text-muted">{account?.email ?? profile?.role}</p>
            </div>
            <Avatar name={displayName} color={profile?.avatarColor} />
            <button
              type="button"
              onClick={signOut}
              aria-label="Log out"
              title="Log out"
              className="grid size-10 place-items-center rounded-full ring-1 ring-inset ring-line transition hover:text-danger hover:ring-danger"
            >
              <LogOut className="size-[18px]" />
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
