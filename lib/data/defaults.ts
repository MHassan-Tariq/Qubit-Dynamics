import type { Preferences, Profile } from "../types";

export const defaultProfile: Profile = {
  name: "Hassan Tariq",
  email: "mhassantariqit@gmail.com",
  role: "Workspace Owner",
  bio: "Runs revenue operations at Qubit Dynamics. Cares about clean pipelines and quiet dashboards.",
  avatarColor: "#0b5a3c",
};

export const defaultPreferences: Preferences = {
  workspaceName: "Qubit Dynamics HQ",
  weeklyDigest: true,
  alertEmails: true,
  productUpdates: false,
  twoFactor: true,
};
