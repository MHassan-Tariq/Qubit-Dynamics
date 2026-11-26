import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Navbar } from "@/components/landing/Navbar";
import { Pricing } from "@/components/landing/Pricing";
import { Faq } from "@/components/landing/Faq";
import { faqItems } from "@/lib/data/marketing";

describe("Navbar", () => {
  it("shows brand, nav links and a primary CTA", () => {
    render(<Navbar />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "#pricing");
    expect(screen.getByRole("link", { name: /Qubit Dynamics/ })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Log in" })[0]).toHaveAttribute("href", "/login");
    expect(screen.getAllByRole("link", { name: "Get started" })[0]).toHaveAttribute("href", "/signup");
  });

  it("toggles the mobile drawer and closes it after choosing a link", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog", { name: "Mobile menu" })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    const drawer = screen.getByRole("dialog", { name: "Mobile menu" });

    await user.click(within(drawer).getByRole("link", { name: "FAQ" }));
    expect(screen.queryByRole("dialog", { name: "Mobile menu" })).not.toBeInTheDocument();
  });
});

describe("Pricing", () => {
  it("renders three tiers and highlights the recommended one", () => {
    render(<Pricing />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByText("Most popular")).toBeInTheDocument();
  });

  it("switches prices when the billing period changes", async () => {
    const user = userEvent.setup();
    render(<Pricing />);
    const growth = screen.getByRole("article", { name: "Growth plan" });
    expect(within(growth).getByText("$79")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Monthly/ })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /^Annual/ }));
    expect(within(growth).getByText("$63")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Annual/ })).toHaveAttribute("aria-pressed", "true");
    expect(within(screen.getByRole("article", { name: "Enterprise plan" })).getByText("Custom")).toBeInTheDocument();
  });
});

describe("Faq", () => {
  it("starts collapsed and expands an answer on click", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const first = screen.getByRole("button", { name: faqItems[0].question });
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(faqItems[0].answer)).not.toBeVisible();

    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(faqItems[0].answer)).toBeVisible();
  });

  it("keeps only one answer open at a time", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const a = screen.getByRole("button", { name: faqItems[0].question });
    const b = screen.getByRole("button", { name: faqItems[1].question });
    await user.click(a);
    await user.click(b);
    expect(a).toHaveAttribute("aria-expanded", "false");
    expect(b).toHaveAttribute("aria-expanded", "true");
  });
});
