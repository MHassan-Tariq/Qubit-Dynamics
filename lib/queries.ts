"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";
import { ApiError } from "./api-error";
import type { LoginInput, SignupInput } from "./auth-validation";
import type { Preferences, Profile, User, UserInput } from "./types";
import type { UserQuery } from "./users";
import { useToast } from "@/components/dashboard/ToastProvider";

/** Query keys: invalidating ["users"] refreshes every page/filter combination at once. */
export const keys = {
  users: ["users"] as const,
  usersPage: (q: UserQuery) => ["users", "page", q] as const,
  summary: ["users", "summary"] as const,
  revenue: ["revenue"] as const,
  settings: ["settings"] as const,
  me: ["me"] as const,
};

// ---- reads -----------------------------------------------------------------------------

/** One server-side page of users. Keeps the previous page on screen while the next loads. */
export const useUsersPage = (query: UserQuery) =>
  useQuery({ queryKey: keys.usersPage(query), queryFn: () => api.listUsers(query), placeholderData: keepPreviousData });

export const useUserSummary = () => useQuery({ queryKey: keys.summary, queryFn: api.getUserSummary });
export const useRevenue = () => useQuery({ queryKey: keys.revenue, queryFn: api.listRevenue });
export const useSettings = () => useQuery({ queryKey: keys.settings, queryFn: api.getSettings });
export const useMe = () => useQuery({ queryKey: keys.me, queryFn: api.me, staleTime: Infinity });

// ---- user mutations --------------------------------------------------------------------

export function useCreateUser() {
  const qc = useQueryClient();
  const { notify } = useToast();
  return useMutation({
    mutationFn: (input: UserInput) => api.createUser(input),
    onSuccess: (user) => {
      void qc.invalidateQueries({ queryKey: keys.users });
      notify(`${user.name} was added.`);
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  const { notify } = useToast();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UserInput }) => api.updateUser(id, input),
    onSuccess: (user) => {
      void qc.invalidateQueries({ queryKey: keys.users });
      notify(`${user.name} was updated.`);
    },
  });
}

export function useRestoreUser() {
  const qc = useQueryClient();
  const { notify } = useToast();
  return useMutation({
    mutationFn: (user: User) => api.restoreUser(user),
    onSuccess: (user) => {
      void qc.invalidateQueries({ queryKey: keys.users });
      notify(`${user.name} was restored.`);
    },
    onError: () => notify("Couldn't restore the user.", "danger"),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  const { notify } = useToast();
  const restore = useRestoreUser();
  return useMutation({
    mutationFn: (user: User) => api.deleteUser(user.id).then(() => user),
    onSuccess: (user) => {
      void qc.invalidateQueries({ queryKey: keys.users });
      notify(`${user.name} was deleted.`, "danger", () => restore.mutate(user));
    },
    onError: (_err, user) => notify(`Couldn't delete ${user.name}. Please try again.`, "danger"),
  });
}

// ---- settings mutations ----------------------------------------------------------------

const errorMessage = (err: unknown, fallback: string) => (err instanceof ApiError ? err.message : fallback);

export function useSaveProfile() {
  const qc = useQueryClient();
  const { notify } = useToast();
  return useMutation({
    mutationFn: (profile: Profile) => api.saveProfile(profile),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.settings });
      notify("Profile saved.");
    },
    onError: (err) => notify(errorMessage(err, "Couldn't save your profile."), "danger"),
  });
}

export function useSavePreferences() {
  const qc = useQueryClient();
  const { notify } = useToast();
  return useMutation({
    mutationFn: (prefs: Preferences) => api.savePreferences(prefs),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.settings });
      notify("Preferences saved.");
    },
    onError: (err) => notify(errorMessage(err, "Couldn't save your preferences."), "danger"),
  });
}

// ---- auth ------------------------------------------------------------------------------

export const useLogin = () => useMutation({ mutationFn: (input: LoginInput) => api.login(input) });
export const useSignup = () => useMutation({ mutationFn: (input: SignupInput) => api.signup(input) });
export const useLogout = () => useMutation({ mutationFn: () => api.logout() });
