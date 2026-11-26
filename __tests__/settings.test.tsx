import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { Toaster } from "@/components/dashboard/Toaster";
import { SettingsView } from "@/components/dashboard/SettingsView";
import { fakeApi } from "./helpers/fake-api";
import { renderWithProviders } from "./helpers/render";

vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).fakeApi);

async function setup() {
  fakeApi.reset();
  const user = userEvent.setup();
  renderWithProviders(
    <>
      <SettingsView />
      <Toaster />
    </>,
  );
  await screen.findByLabelText("Full name");
  return user;
}

describe("SettingsView", () => {
  it("prefills the profile from the API", async () => {
    await setup();
    expect(screen.getByLabelText("Full name")).toHaveValue("Hassan Tariq");
  });

  it("blocks saving an invalid profile and shows Yup errors", async () => {
    const user = await setup();
    await user.clear(screen.getByLabelText("Full name"));
    await user.clear(screen.getByLabelText("Email"));
    await user.type(screen.getByLabelText("Email"), "bad");
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    expect(await screen.findByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(fakeApi.saveProfile).not.toHaveBeenCalled();
  });

  it("saves a valid profile and confirms", async () => {
    const user = await setup();
    await user.clear(screen.getByLabelText("Full name"));
    await user.type(screen.getByLabelText("Full name"), "Hassan T.");
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Profile saved."));
    expect(fakeApi.saveProfile).toHaveBeenCalledWith(expect.objectContaining({ name: "Hassan T." }));
  });

  it("saves preferences", async () => {
    const user = await setup();
    const toggle = screen.getByRole("switch", { name: "Product updates" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Preferences saved."));
    expect(fakeApi.savePreferences).toHaveBeenCalledWith(expect.objectContaining({ productUpdates: true }));
  });

  it("requires a workspace name", async () => {
    const user = await setup();
    await user.clear(screen.getByLabelText("Workspace name"));
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(await screen.findByText("Workspace name is required.")).toBeInTheDocument();
  });
});
