import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ApiError } from "@/lib/api-error";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("@/lib/api", async () => (await import("./helpers/fake-api")).fakeApi);

import * as api from "@/lib/api";
import { renderWithProviders } from "./helpers/render";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";

beforeEach(() => vi.clearAllMocks());

describe("LoginForm", () => {
  it("shows validation errors and does not call the API", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it("logs in and goes to the dashboard (or the safe `next` path)", async () => {
    vi.mocked(api.login).mockResolvedValue({ name: "Jo", email: "jo@x.co" });
    const user = userEvent.setup();
    renderWithProviders(<LoginForm next="/dashboard/users" />);
    await user.type(screen.getByLabelText("Email"), "jo@x.co");
    await user.type(screen.getByLabelText("Password"), "Passw0rdX");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard/users"));
    expect(api.login).toHaveBeenCalledWith({ email: "jo@x.co", password: "Passw0rdX" });
  });

  it("shows the server's error for bad credentials", async () => {
    vi.mocked(api.login).mockRejectedValue(new ApiError(401, "Incorrect email or password."));
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);
    await user.type(screen.getByLabelText("Email"), "jo@x.co");
    await user.type(screen.getByLabelText("Password"), "nope");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.");
    expect(push).not.toHaveBeenCalled();
  });

  it("toggles password visibility and can fill the demo account", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);
    const pw = screen.getByLabelText("Password");
    expect(pw).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(pw).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Use demo account" }));
    expect(screen.getByLabelText("Email")).toHaveValue("mhassantariqit@gmail.com");
  });
});

describe("SignupForm", () => {
  async function fill(user: ReturnType<typeof userEvent.setup>, confirm = "Passw0rdX") {
    await user.type(screen.getByLabelText("Full name"), "Jo Park");
    await user.type(screen.getByLabelText("Email"), "jo@park.co");
    await user.type(screen.getByLabelText("Password"), "Passw0rdX");
    await user.type(screen.getByLabelText("Confirm password"), confirm);
  }

  it("validates password strength and confirmation", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignupForm />);
    await user.type(screen.getByLabelText("Password"), "short");
    await user.type(screen.getByLabelText("Confirm password"), "other");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect((await screen.findAllByText(/at least 8 characters/i)).length).toBeGreaterThan(0);
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
    expect(api.signup).not.toHaveBeenCalled();
  });

  it("creates the account and redirects to the dashboard", async () => {
    vi.mocked(api.signup).mockResolvedValue({ name: "Jo Park", email: "jo@park.co" });
    const user = userEvent.setup();
    renderWithProviders(<SignupForm />);
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(api.signup).toHaveBeenCalledWith({ name: "Jo Park", email: "jo@park.co", password: "Passw0rdX", confirmPassword: "Passw0rdX" });
  });

  it("shows a field error when the email is already registered", async () => {
    vi.mocked(api.signup).mockRejectedValue(new ApiError(409, "exists", { email: "An account with this email already exists." }));
    const user = userEvent.setup();
    renderWithProviders(<SignupForm />);
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("An account with this email already exists.")).toBeInTheDocument();
  });
});
