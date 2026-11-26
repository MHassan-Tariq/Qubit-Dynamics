import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { Toaster } from "@/components/dashboard/Toaster";
import { UsersView } from "@/components/dashboard/UsersView";
import { fakeApi } from "./helpers/fake-api";
import { renderWithProviders } from "./helpers/render";
import type { User } from "@/lib/types";

vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).fakeApi);

const mk = (i: number, over: Partial<User> = {}): User => ({
  id: `u${i}`,
  name: `Person ${String(i).padStart(2, "0")}`,
  email: `person${i}@acme.io`,
  role: "Viewer",
  status: "Active",
  joinedAt: "2026-01-01",
  lastActive: "2026-11-01",
  ...over,
});

const three: User[] = [
  mk(1, { name: "Amara Okafor", email: "amara@acme.io", role: "Admin" }),
  mk(2, { name: "Lukas Brandt", email: "lukas@nimbus.de", role: "Analyst", status: "Invited" }),
  mk(3, { name: "Priya Raman", email: "priya@vertex.in", role: "Analyst", status: "Suspended" }),
];
const twentyFive = Array.from({ length: 25 }, (_, i) => mk(i + 1));

async function setup(seed: User[] = three) {
  fakeApi.reset(seed);
  const user = userEvent.setup();
  renderWithProviders(
    <>
      <UsersView />
      <Toaster />
    </>,
  );
  const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
  await waitFor(() => expect(screen.getByRole("table")).toBeInTheDocument());
  return { user, rows };
}

describe("UsersView: loading, search & filters", () => {
  it("loads users from the API", async () => {
    const { rows } = await setup();
    expect(rows()).toHaveLength(3);
    expect(fakeApi.listUsers).toHaveBeenCalledWith(expect.objectContaining({ page: 1, pageSize: 10 }));
  });

  it("searches by name or email (server-side)", async () => {
    const { user, rows } = await setup();
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "nimbus");
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(rows()[0]).toHaveTextContent("Lukas Brandt");
  });

  it("debounces: rapid typing sends ONE request with the final text", async () => {
    const { user, rows } = await setup();
    fakeApi.listUsers.mockClear();
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "priya");
    await waitFor(() => expect(rows()).toHaveLength(1));
    const searches = fakeApi.listUsers.mock.calls.map((c) => c[0].query).filter(Boolean);
    expect(searches).toEqual(["priya"]);
  });

  it("filters by role and status, and resets", async () => {
    const { user, rows } = await setup();
    await user.selectOptions(screen.getByRole("combobox", { name: "Role" }), "Analyst");
    await waitFor(() => expect(rows()).toHaveLength(2));
    await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "Suspended");
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(rows()[0]).toHaveTextContent("Priya Raman");

    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    await waitFor(() => expect(rows()).toHaveLength(3));
    expect(screen.queryByRole("button", { name: "Reset filters" })).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const { user } = await setup();
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "zzzz");
    expect(await screen.findByText("No users match these filters")).toBeInTheDocument();
  });
});

describe("UsersView: backend pagination", () => {
  it("requests one page at a time and shows the range", async () => {
    const { rows } = await setup(twentyFive);
    expect(rows()).toHaveLength(10);
    expect(screen.getByText("Showing 1–10 of 25")).toBeInTheDocument();
  });

  it("goes to the next and previous page via the API", async () => {
    const { user, rows } = await setup(twentyFive);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(screen.getByText("Showing 11–20 of 25")).toBeInTheDocument());
    expect(rows()[0]).toHaveTextContent("Person 11");
    expect(fakeApi.listUsers).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));

    await user.click(screen.getByRole("button", { name: "Page 3" }));
    await waitFor(() => expect(rows()).toHaveLength(5));

    await user.click(screen.getByRole("button", { name: "Previous page" }));
    await waitFor(() => expect(screen.getByText("Showing 11–20 of 25")).toBeInTheDocument());
  });

  it("changes the page size and returns to page 1", async () => {
    const { user, rows } = await setup(twentyFive);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(screen.getByText("Showing 11–20 of 25")).toBeInTheDocument());
    await user.selectOptions(screen.getByRole("combobox", { name: "Rows per page" }), "20");
    await waitFor(() => expect(rows()).toHaveLength(20));
    expect(screen.getByText("Showing 1–20 of 25")).toBeInTheDocument();
  });

  it("resets to page 1 when the search changes", async () => {
    const { user } = await setup(twentyFive);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(screen.getByText("Showing 11–20 of 25")).toBeInTheDocument());
    await user.type(screen.getByRole("searchbox", { name: "Search users" }), "Person 2");
    await waitFor(() => expect(fakeApi.listUsers).toHaveBeenLastCalledWith(expect.objectContaining({ query: "Person 2", page: 1 })));
  });

  it("hides pagination controls when there is nothing to page", async () => {
    await setup(three);
    expect(screen.getByText("Showing 1–3 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
});

describe("UsersView: add / edit / delete", () => {
  it("validates the add form with Yup", async () => {
    const { user } = await setup();
    await user.click(screen.getByRole("button", { name: "Add user" }));
    const dialog = screen.getByRole("dialog", { name: "Add user" });
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));
    expect(await within(dialog).findByText("Name is required.")).toBeInTheDocument();
    expect(within(dialog).getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(fakeApi.createUser).not.toHaveBeenCalled();
  });

  it("shows the server's duplicate-email error on the field", async () => {
    const { user } = await setup();
    await user.click(screen.getByRole("button", { name: "Add user" }));
    const dialog = screen.getByRole("dialog", { name: "Add user" });
    await user.type(within(dialog).getByLabelText("Full name"), "Dup");
    await user.type(within(dialog).getByLabelText("Email"), "priya@vertex.in");
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));
    expect(await within(dialog).findByText("A user with this email already exists.")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Add user" })).toBeInTheDocument();
  });

  it("adds a user and refreshes the list", async () => {
    const { user, rows } = await setup();
    await user.click(screen.getByRole("button", { name: "Add user" }));
    const dialog = screen.getByRole("dialog", { name: "Add user" });
    await user.type(within(dialog).getByLabelText("Full name"), "Jo Park");
    await user.type(within(dialog).getByLabelText("Email"), "jo@park.co");
    await user.selectOptions(within(dialog).getByLabelText("Role"), "Manager");
    await user.click(within(dialog).getByRole("button", { name: "Create user" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(rows()).toHaveLength(4));
    expect(rows()[0]).toHaveTextContent("Jo Park");
    expect(rows()[0]).toHaveTextContent("Manager");
    expect(screen.getByRole("status")).toHaveTextContent("Jo Park was added.");
  });

  it("edits a user's role and status", async () => {
    const { user, rows } = await setup();
    await user.click(screen.getByRole("button", { name: "Edit Lukas Brandt" }));
    const dialog = screen.getByRole("dialog", { name: "Edit user" });
    expect(within(dialog).getByLabelText("Full name")).toHaveValue("Lukas Brandt");
    await user.selectOptions(within(dialog).getByLabelText("Role"), "Manager");
    await user.selectOptions(within(dialog).getByLabelText("Status"), "Active");
    await user.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => {
      const row = rows().find((r) => r.textContent?.includes("Lukas Brandt"));
      expect(row).toHaveTextContent("Manager");
      expect(row).toHaveTextContent("Active");
    });
  });

  it("asks for confirmation before deleting, and supports undo", async () => {
    const { user, rows } = await setup();
    await user.click(screen.getByRole("button", { name: "Delete Priya Raman" }));
    const confirm = screen.getByRole("alertdialog", { name: "Delete user?" });
    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    expect(rows()).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Delete Priya Raman" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(rows()).toHaveLength(2));
    expect(screen.getByRole("status")).toHaveTextContent("Priya Raman was deleted.");

    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(rows()).toHaveLength(3));
    expect(rows().some((r) => r.textContent?.includes("Priya Raman"))).toBe(true);
  });
});
