import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTripsStore } from "@/global-states/trips-store";
import { makeTrip, resetTripsStore } from "./fixtures";
import { TripCard } from "../trip-card";

/*
 * FE-P02 — thẻ chuyến dùng viewStatus/đồng hồ giữ chỗ và hiển thị lỗi
 * xác nhận đúng thẻ (BUG-09/FE-3).
 */
beforeEach(() => {
  resetTripsStore();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-15T10:00:00+07:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("TripCard — viewStatus EXPIRED từ API", () => {
  it("thẻ hết hạn giữ chỗ hiện nhãn riêng và không có nút xác nhận/hủy", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "canceled",
          statusLabel: "Hết hạn giữ chỗ",
          alert: undefined,
        })}
      />,
    );

    expect(screen.getByText("Hết hạn giữ chỗ")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Xác nhận" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hủy vé" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Đặt lại chuyến" })).toBeInTheDocument();
  });
});

describe("TripCard — đếm ngược giữ chỗ trên client", () => {
  it("HOLDING còn hạn hiển thị đồng hồ mm:ss và nút vẫn bấm được", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "pending",
          holdExpiresAt: "2026-01-15T10:04:59+07:00",
        })}
      />,
    );

    expect(screen.getByRole("timer")).toHaveTextContent("Giữ chỗ còn 04:59");
    expect(screen.getByRole("button", { name: "Xác nhận" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Hủy vé" })).toBeEnabled();
  });

  it("đồng hồ chạy mỗi giây và về 00:00 khi hết hạn", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "pending",
          holdExpiresAt: "2026-01-15T10:00:03+07:00",
        })}
      />,
    );

    expect(screen.getByRole("timer")).toHaveTextContent("00:03");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole("timer")).toHaveTextContent("00:02");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole("timer")).toHaveTextContent(
      "Đã quá thời gian giữ chỗ, vui lòng đặt lại.",
    );
  });

  it("HOLDING hết hạn theo đồng hồ → nhãn 'Hết hạn giữ chỗ' và vô hiệu nút", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "pending",
          holdExpiresAt: "2026-01-15T10:00:02+07:00",
        })}
      />,
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText("Hết hạn giữ chỗ")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xác nhận" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hủy vé" })).toBeDisabled();
    expect(screen.getByRole("timer")).toHaveTextContent(
      "Đã quá thời gian giữ chỗ, vui lòng đặt lại.",
    );
  });
});

describe("TripCard — lỗi xác nhận hiện đúng thẻ (actionError)", () => {
  it("chỉ thẻ có lỗi hiển thị thông báo role=alert", () => {
    useTripsStore.setState({
      actionErrorByBookingId: { "booking-err": "Đơn đã hết hạn giữ chỗ" },
    });

    render(
      <div>
        <TripCard trip={makeTrip({ id: "booking-ok" })} />
        <TripCard
          trip={makeTrip({ id: "booking-err", status: "pending" })}
        />
      </div>,
    );

    const cards = screen.getAllByRole("article");
    expect(
      within(cards[0]).queryByRole("alert"),
    ).not.toBeInTheDocument();
    expect(
      within(cards[1]).getByRole("alert"),
    ).toHaveTextContent("Đơn đã hết hạn giữ chỗ");
  });

  it("khi đang xác nhận (submitting) nút bị khoá", () => {
    useTripsStore.setState({ confirmingId: "booking-9" });
    render(<TripCard trip={makeTrip({ id: "booking-9", status: "pending" })} />);

    expect(screen.getByRole("button", { name: "Đang xác nhận..." })).toBeDisabled();
  });

  it("bấm Xác nhận lại khi thẻ đang có lỗi vẫn gọi action với đúng id (retry)", () => {
    const confirmBooking = vi.fn();
    useTripsStore.setState({
      confirmBooking,
      actionErrorByBookingId: { "booking-7": "Đơn đã hết hạn giữ chỗ" },
    });

    render(<TripCard trip={makeTrip({ id: "booking-7", status: "pending" })} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));

    expect(confirmBooking).toHaveBeenCalledWith("booking-7");
  });
});

describe("TripCard — đơn đã thu tiền", () => {
  it("đơn CONFIRMED đã thu tiền không còn nút Hủy vé (canCancel = false)", () => {
    render(
      <TripCard
        trip={makeTrip({
          status: "confirmed",
          payNote: "Đã thanh toán 250.000đ",
          canCancel: false,
        })}
      />,
    );

    expect(screen.getByText(/Đã thanh toán 250\.000đ/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hủy vé" })).not.toBeInTheDocument();
  });
});

describe("TripCard — dữ liệu giữ chỗ", () => {
  it("reset store xoá lỗi theo thẻ", () => {
    useTripsStore.setState({
      actionErrorByBookingId: { "booking-1": "lỗi cũ" },
    });
    resetTripsStore();
    expect(useTripsStore.getState().actionErrorByBookingId).toEqual({});
  });
});
