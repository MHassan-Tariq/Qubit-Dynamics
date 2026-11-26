import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { DashboardProvider } from "@/components/dashboard/DashboardProvider";
import { Toaster } from "@/components/dashboard/Toaster";
import { SettingsView } from "@/components/dashboard/SettingsView";

vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).createFakeApi());

function setup() {
  const user = userEvent.setup();
  render(
    <DashboardProvider initialUsers={[]} initialRevenue={[]}>
      <SettingsView />
      <Toaster />
    </DashboardProvider>,
  );
  return user;
}

describe("SettingsView", () => {
  it("prefills the profile", () => {
    setup();
    expect(screen.getByLabelText("Full name")).toHaveValue("Nadia Khan");
  });

  it("blocks saving an invalid profile and shows errors", async () => {
    const user = setup();
    await user.clear(screen.getByLabelText("Full name"));
    await user.clear(screen.getByLabelText("Email"));
    await user.type(screen.getByLabelText("Email"), "bad");
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    expect(screen.getByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
  });

  it("saves a valid profile and confirms", async () => {
    const user = setup();
    await user.clear(screen.getByLabelText("Full name"));
    await user.type(screen.getByLabelText("Full name"), "Nadia K.");
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Profile saved."));
  });

  it("saves preferences", async () => {
    const user = setup();
    const toggle = screen.getByRole("switch", { name: "Product updates" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Preferences saved."));
  });
});
