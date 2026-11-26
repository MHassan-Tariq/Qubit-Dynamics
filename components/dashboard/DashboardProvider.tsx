"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { Preferences, Profile, RevenuePoint, User, UserInput } from "@/lib/types";
import { usersReducer } from "@/lib/users";
import { ApiError } from "@/lib/api-error";
import * as api from "@/lib/api";
import { defaultPreferences, defaultProfile } from "@/lib/data/defaults";

export interface Toast {
  id: number;
  message: string;
  tone: "success" | "danger";
  undo?: () => void | Promise<void>;
}

interface DashboardContextValue {
  users: User[];
  revenue: RevenuePoint[];
  loading: boolean;
  toast: Toast | null;
  dismissToast: () => void;
  notify: (message: string, tone?: Toast["tone"]) => void;
  addUser: (input: UserInput) => Promise<void>;
  editUser: (id: string, input: UserInput) => Promise<void>;
  removeUser: (id: string) => Promise<void>;
  account: api.AccountInfo | null;
  profile: Profile;
  preferences: Preferences;
  saveProfile: (profile: Profile) => Promise<void>;
  savePreferences: (prefs: Preferences) => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

interface ProviderProps {
  children: ReactNode;
  /** Skip the initial mock fetch (used by tests and storybook-style previews). */
  initialUsers?: User[];
  initialRevenue?: RevenuePoint[];
}

export function DashboardProvider({ children, initialUsers, initialRevenue }: ProviderProps) {
  const [users, dispatch] = useReducer(usersReducer, initialUsers ?? []);
  const [revenue, setRevenue] = useState<RevenuePoint[]>(initialRevenue ?? []);
  const [loading, setLoading] = useState(!initialUsers);
  const [toast, setToast] = useState<Toast | null>(null);
  const [account, setAccount] = useState<api.AccountInfo | null>(null);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const toastId = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const usersRef = useRef(users);
  useEffect(() => {
    usersRef.current = users;
  }, [users]);

  const dismissToast = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, tone: Toast["tone"], undo?: () => void) => {
    clearTimeout(timer.current);
    toastId.current += 1;
    setToast({ id: toastId.current, message, tone, undo });
    timer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  useEffect(() => {
    if (initialUsers) return;
    let cancelled = false;
    Promise.all([api.listUsers(), api.listRevenue(), api.getSettings(), api.me()])
      .then(([u, r, settings, who]) => {
        if (cancelled) return;
        dispatch({ type: "set", users: u });
        setRevenue(r);
        setAccount(who);
        setProfile(settings.profile);
        setPreferences(settings.preferences);
      })
      .catch(() => {
        if (!cancelled) showToast("Couldn't load data from the database. Refresh to try again.", "danger");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialUsers, showToast]);

  const notify = useCallback((message: string, tone: Toast["tone"] = "success") => showToast(message, tone), [showToast]);

  const addUser = useCallback(
    async (input: UserInput) => {
      const user = await api.createUser(input);
      dispatch({ type: "add", user });
      showToast(`${user.name} was added.`, "success");
    },
    [showToast],
  );

  const editUser = useCallback(
    async (id: string, input: UserInput) => {
      const saved = await api.updateUser(id, input);
      dispatch({ type: "update", id, changes: { name: saved.name, email: saved.email, role: saved.role, status: saved.status } });
      showToast(`${saved.name} was updated.`, "success");
    },
    [showToast],
  );

  const removeUser = useCallback(
    async (id: string) => {
      const index = usersRef.current.findIndex((u) => u.id === id);
      const user = usersRef.current[index];
      if (!user) return;
      try {
        await api.deleteUser(id);
      } catch {
        showToast(`Couldn't delete ${user.name}. Please try again.`, "danger");
        return;
      }
      dispatch({ type: "remove", id });
      showToast(`${user.name} was deleted.`, "danger", async () => {
        try {
          await api.restoreUser(user);
          dispatch({ type: "restore", user, index });
          showToast(`${user.name} was restored.`, "success");
        } catch {
          showToast(`Couldn't restore ${user.name}.`, "danger");
        }
      });
    },
    [showToast],
  );

  const saveProfile = useCallback(
    async (next: Profile) => {
      try {
        setProfile(await api.saveProfile(next));
        showToast("Profile saved.", "success");
      } catch (err) {
        showToast(err instanceof ApiError ? err.message : "Couldn't save your profile.", "danger");
      }
    },
    [showToast],
  );

  const savePreferences = useCallback(
    async (next: Preferences) => {
      try {
        setPreferences(await api.savePreferences(next));
        showToast("Preferences saved.", "success");
      } catch (err) {
        showToast(err instanceof ApiError ? err.message : "Couldn't save your preferences.", "danger");
      }
    },
    [showToast],
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      users, revenue, loading, toast, dismissToast, notify, addUser, editUser, removeUser,
      account, profile, preferences, saveProfile, savePreferences,
    }),
    [account, users, revenue, loading, toast, dismissToast, notify, addUser, editUser, removeUser, profile, preferences, saveProfile, savePreferences],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardProvider>");
  return ctx;
}
