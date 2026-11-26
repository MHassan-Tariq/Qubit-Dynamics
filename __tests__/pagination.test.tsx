import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { pageWindow, rangeLabel } from "@/lib/pagination";
import { Pagination } from "@/components/ui/Pagination";

describe("pageWindow", () => {
  it("shows every page when there are few", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("collapses long ranges with ellipses around the current page", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, "…", 20]);
    expect(pageWindow(10, 20)).toEqual([1, "…", 9, 10, 11, "…", 20]);
    expect(pageWindow(20, 20)).toEqual([1, "…", 19, 20]);
  });
  it("never hides a single page behind an ellipsis", () => {
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, "…", 20]);
    expect(pageWindow(3, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("rangeLabel", () => {
  it("describes the visible slice", () => {
    expect(rangeLabel(1, 10, 25)).toBe("Showing 1–10 of 25");
    expect(rangeLabel(3, 10, 25)).toBe("Showing 21–25 of 25");
    expect(rangeLabel(1, 10, 0)).toBe("No results");
  });
});

describe("Pagination", () => {
  const setup = (over: Partial<React.ComponentProps<typeof Pagination>> = {}) => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(<Pagination page={2} pageSize={10} total={45} totalPages={5} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} {...over} />);
    return { onPageChange, onPageSizeChange, user: userEvent.setup() };
  };

  it("shows the range and marks the current page", () => {
    setup();
    expect(screen.getByText("Showing 11–20 of 45")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });
  it("goes to previous, next and a specific page", async () => {
    const { user, onPageChange } = setup();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    await user.click(screen.getByRole("button", { name: "Page 4" }));
    expect(onPageChange.mock.calls.map((c) => c[0])).toEqual([3, 1, 4]);
  });
  it("disables Previous on the first page and Next on the last", () => {
    setup({ page: 1 });
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });
  it("disables Next on the last page", () => {
    setup({ page: 5 });
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
  it("changes the page size", async () => {
    const { user, onPageSizeChange } = setup();
    await user.selectOptions(screen.getByRole("combobox", { name: "Rows per page" }), "20");
    expect(onPageSizeChange).toHaveBeenCalledWith(20);
  });
});
