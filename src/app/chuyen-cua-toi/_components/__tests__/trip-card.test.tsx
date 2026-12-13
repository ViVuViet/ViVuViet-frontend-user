import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTripsStore } from "@/global-states/trips-store";
import { TripCard } from "../trip-card";
import { makeTrip, resetTripsStore } from "./fixtures";

beforeEach(() => {
  resetTripsStore();
});

describe("TripCard — nội dung theo trạng thái", () => {
  it("chuyến đã xác nhận hiển thị badge, mã đặt chỗ và giá đã định dạng", () => {
    render(<TripCard trip={makeTrip()} />);

    const card = screen.getByRole("article");
    expect(card).toHaveAccessibleName(/Chuyến đi Vinh/i);
    expect(screen.getByText("Đã xác nhận")).toBeInTheDocument();
    expect(screen.getByText(/BK-1001/)).toBeInTheDocument();
    expect(screen.getByText("250.000đ")).toBeInTheDocument();
  });

  it("chuyến chờ xác nhận có nút Xác nhận + Hủy vé, không có nút Đặt lại", () => {
    render(<TripCard trip={makeTrip({ status: "pending" })} />);

    expect(screen.getByRole("button", { name: "Xác nhận" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hủy vé" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Đặt lại" })).not.toBeInTheDocument();
  });

  it("chuyến đang di chuyển không có nút thao tác nào ngoài Xem vé", () => {
    render(<TripCard trip={makeTrip({ status: "ongoing" })} />);

    expect(screen.getByText("Đang di chuyển")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hủy vé" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Xác nhận" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Đặt lại/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem vé" })).toBeInTheDocument();
  });

  it("chuyến đã hoàn thành hiển thị nút Đặt lại", () => {
    render(<TripCard trip={makeTrip({ status: "done" })} />);

    expect(screen.getByText("Đã hoàn thành")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Đặt lại" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hủy vé" })).not.toBeInTheDocument();
  });

  it("chuyến đã hủy hiển thị cảnh báo hoàn tiền và nút Đặt lại chuyến", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "canceled",
          alert: {
            tone: "green",
            icon: "wallet",
            message: "Ghế đã được giải phóng, tiền hoàn trong 1–3 ngày.",
          },
        })}
      />,
    );

    expect(screen.getByText("Đã hủy")).toBeInTheDocument();
    expect(
      screen.getByText("Ghế đã được giải phóng, tiền hoàn trong 1–3 ngày."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Đặt lại chuyến" })).toBeInTheDocument();
  });
});

describe("TripCard — tương tác", () => {
  it("bấm Hủy vé gọi openCancel với đúng id chuyến", async () => {
    const openCancel = vi.fn();
    useTripsStore.setState({ openCancel });
    const user = userEvent.setup();

    render(<TripCard trip={makeTrip({ id: "trip-42" })} />);
    await user.click(screen.getByRole("button", { name: "Hủy vé" }));

    expect(openCancel).toHaveBeenCalledWith("trip-42");
  });

  it("bấm Xác nhận gọi confirmBooking với đúng id chuyến", async () => {
    const confirmBooking = vi.fn();
    useTripsStore.setState({ confirmBooking });
    const user = userEvent.setup();

    render(<TripCard trip={makeTrip({ id: "trip-7", status: "pending" })} />);
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));

    expect(confirmBooking).toHaveBeenCalledWith("trip-7");
  });

  it("khi đang xác nhận, nút Xác nhận bị khoá và đổi nhãn", () => {
    // Trạng thái loading được đọc từ store theo id chuyến (đặt trước khi render).
    useTripsStore.setState({ confirmingId: "trip-9" });
    render(
      <TripCard trip={makeTrip({ id: "trip-9", status: "pending" })} />,
    );

    const button = screen.getByRole("button", { name: "Đang xác nhận..." });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
