import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resolveTheme, THEME_INIT_SCRIPT, THEME_KEY } from "@/lib/theme";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

describe("resolveTheme", () => {
  it("honours a stored choice", () => {
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
  });
  it("defaults to light when nothing valid is stored (system preference is ignored)", () => {
    expect(resolveTheme(null)).toBe("light");
    expect(resolveTheme("banana")).toBe("light");
  });
  it("the pre-paint script never consults the system colour scheme", () => {
    expect(THEME_INIT_SCRIPT).not.toContain("prefers-color-scheme");
  });
});

describe("ThemeToggle", () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = "light";
    localStorage.clear();
  });

  it("switches to dark, updates the document and remembers the choice", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  });

  it("switches back to light", async () => {
    const user = userEvent.setup();
    document.documentElement.dataset.theme = "dark";
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });
});
