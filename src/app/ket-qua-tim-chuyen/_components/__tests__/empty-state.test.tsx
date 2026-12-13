import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EmptyState } from "../empty-state";

describe("EmptyState — không có chuyến phù hợp", () => {
  it("hiển thị tiêu đề, gợi ý và hai hành động", () => {
    render(<EmptyState onReset={() => {}} />);

    expect(screen.getByText("Không có chuyến phù hợp")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Xóa bộ lọc" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Sửa tìm kiếm" }),
    ).toHaveAttribute("href", "/#dat-xe");
  });

  it("bấm 'Xóa bộ lọc' gọi onReset", async () => {
    const onReset = vi.fn();
    const user = userEvent.setup();
    render(<EmptyState onReset={onReset} />);

    await user.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
