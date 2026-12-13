import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import type { TripSeatResponse } from "@/api/trip/api/types";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import { SeatButton } from "../seat-button";

function makeSeat(overrides: Partial<TripSeatResponse> = {}): TripSeatResponse {
  return {
    id: "seat-1",
    seatCode: "A01",
    rowNo: 1,
    columnNo: 1,
    available: true,
    ...overrides,
  };
}

beforeEach(() => {
  useBookingDetailStore.setState({
    selectedSeats: [],
    status: null,
    totalLoading: false,
  });
});

describe("SeatButton — ghế còn trống", () => {
  it("ghế chưa chọn có aria-pressed=false và bấm sẽ thêm vào lựa chọn", async () => {
    const user = userEvent.setup();
    render(<SeatButton seat={makeSeat()} picked={false} />);

    const button = screen.getByRole("button", { name: "A01" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(useBookingDetailStore.getState().selectedSeats).toEqual([
      { id: "seat-1", seatCode: "A01" },
    ]);
  });

  it("ghế đang chọn có aria-pressed=true và bấm sẽ bỏ khỏi lựa chọn", async () => {
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
    });
    const user = userEvent.setup();
    render(<SeatButton seat={makeSeat()} picked />);

    const button = screen.getByRole("button", { name: "A01" });
    expect(button).toHaveAttribute("aria-pressed", "true");

    await user.click(button);
    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
  });
});

describe("SeatButton — ghế đã bị đặt", () => {
  it("ghế không trống bị vô hiệu hoá, có nhãn rõ và không đổi lựa chọn", async () => {
    const user = userEvent.setup();
    render(<SeatButton seat={makeSeat({ seatCode: "A03", available: false })} picked={false} />);

    const button = screen.getByRole("button", { name: "Ghế A03 — đã bị đặt" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
  });
});
