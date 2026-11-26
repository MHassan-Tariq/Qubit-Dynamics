import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { DashboardProvider } from "@/components/dashboard/DashboardProvider";
import { Toaster } from "@/components/dashboard/Toaster";
import { UsersView } from "@/components/dashboard/UsersView";
import type { User } from "@/lib/types";

const users: User[] = [
  { id: "1", name: "Amara Okafor", email: "amara@acme.io", role: "Admin", status: "Active", joinedAt: "2025-01-10", lastActive: "2026-11-20" },
  { id: "2", name: "Lukas Brandt", email: "lukas@nimbus.de", role: "Analyst", status: "Invited", joinedAt: "2026-03-02", lastActive: "2026-11-01" },
  { id: "3", name: "Priya Raman", email: "priya@vertex.in", role: "Analyst", status: "Suspended", joinedAt: "2025-06-18", lastActive: "2026-08-14" },
];

vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).createFakeApi());

function setup() {
  const user = userEvent.setup();
  render(
    <DashboardProvider initialUsers={users} initialRevenue={[]}>
      <UsersView />
      <Toaster />
    </DashboardProvider>,
  );
  const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
  return { user, rows };
}

describe("UsersView search & filters", () => {
  it("lists all users", () => {
    const { rows } = setup();
    expect(rows()).toHaveLength(3);
  });

  it("filters in real time by name or email", async () => {
    const { user, rows } = setup();
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "nimbus");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("Lukas Brandt");
  });

  it("filters by role and status, and resets", async () => {
    const { user, rows } = setup();
    await user.selectOptions(screen.getByRole("combobox", { name: "Role" }), "Analyst");
    expect(rows()).toHaveLength(2);
    await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "Suspended");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("Priya Raman");

    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(rows()).toHaveLength(3);
    expect(screen.queryByRole("button", { name: "Reset filters" })).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const { user } = setup();
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "zzzz");
    expect(screen.getByText("No users match these filters")).toBeInTheDocument();
  });
});

describe("UsersView add / edit / delete", () => {
  it("validates the add form", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Add user" }));
    const dialog = screen.getByRole("dialog", { name: "Add user" });
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));
    expect(within(dialog).getByText("Name is required.")).toBeInTheDocument();
    expect(within(dialog).getByText("Enter a valid email address.")).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText("Email"), "priya@vertex.in");
    await user.type(within(dialog).getByLabelText("Full name"), "Dup");
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));
    expect(within(dialog).getByText("A user with this email already exists.")).toBeInTheDocument();
  });

  it("adds a user", async () => {
    const { user, rows } = setup();
    await user.click(screen.getByRole("button", { name: "Add user" }));
    const dialog = screen.getByRole("dialog", { name: "Add user" });
    await user.type(within(dialog).getByLabelText("Full name"), "Jo Park");
    await user.type(within(dialog).getByLabelText("Email"), "jo@park.co");
    await user.selectOptions(within(dialog).getByLabelText("Role"), "Manager");
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(rows()).toHaveLength(4);
    expect(rows()[0]).toHaveTextContent("Jo Park");
    expect(rows()[0]).toHaveTextContent("Manager");
    expect(screen.getByRole("status")).toHaveTextContent("Jo Park was added.");
  });

  it("edits a user's role and status", async () => {
    const { user, rows } = setup();
    await user.click(screen.getByRole("button", { name: "Edit Lukas Brandt" }));
    const dialog = screen.getByRole("dialog", { name: "Edit user" });
    expect(within(dialog).getByLabelText("Full name")).toHaveValue("Lukas Brandt");
    await user.selectOptions(within(dialog).getByLabelText("Role"), "Manager");
    await user.selectOptions(within(dialog).getByLabelText("Status"), "Active");
    await user.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const row = rows().find((r) => r.textContent?.includes("Lukas Brandt"));
    expect(row).toHaveTextContent("Manager");
    expect(row).toHaveTextContent("Active");
  });

  it("asks for confirmation before deleting, and supports undo", async () => {
    const { user, rows } = setup();
    await user.click(screen.getByRole("button", { name: "Delete Priya Raman" }));
    const confirm = screen.getByRole("alertdialog", { name: "Delete user?" });
    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    expect(rows()).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Delete Priya Raman" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(rows()).toHaveLength(2));
    expect(screen.getByRole("status")).toHaveTextContent("Priya Raman was deleted.");

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(rows()).toHaveLength(3);
    expect(rows()[2]).toHaveTextContent("Priya Raman");
  });
});
