import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TripsErrorState } from "../trips-error-state";
import { TripsLoadingState } from "../trips-loading-state";

describe("TripsErrorState", () => {
  it("hiển thị thông báo lỗi và nút thử lại gọi onRetry", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<TripsErrorState onRetry={onRetry} />);

    expect(
      screen.getByText("Không tải được chuyến của bạn"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Thử lại/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("TripsLoadingState", () => {
  it("hiển thị trạng thái đang tải", () => {
    render(<TripsLoadingState />);
    expect(screen.getByText("Đang tải chuyến của bạn...")).toBeInTheDocument();
  });
});
