import type { Metadata } from "next";
import { SettingsView } from "@/components/dashboard/SettingsView";

export const metadata: Metadata = { title: "Profile & settings" };

export default function SettingsPage() {
  return <SettingsView />;
}
