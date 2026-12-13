import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import type { TripSeatResponse } from "@/api/trip/api/types";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { SeatMapPanel } from "../seat-map";

const SEATS_URL = "http://localhost:8080/trips/trip-1/seats";

function makeSeats(): TripSeatResponse[] {
  return [
    { id: "s1", seatCode: "A01", rowNo: 1, columnNo: 1, available: true },
    { id: "s2", seatCode: "A02", rowNo: 1, columnNo: 2, available: false },
  ];
}

function renderPanel() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SeatMapPanel tripId="trip-1" />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useBookingDetailStore.setState({
    selectedSeats: [],
    pendingBookingId: null,
    status: null,
    totalLoading: false,
  });
});

describe("SeatMapPanel — trạng thái", () => {
  it("không có ghế: báo chuyến chưa có sơ đồ ghế", async () => {
    server.use(http.get(SEATS_URL, () => jsonEnvelope([])));
    renderPanel();

    expect(
      await screen.findByText("Chuyến này chưa có sơ đồ ghế."),
    ).toBeInTheDocument();
  });

  it("lỗi tải: hiển thị thông báo và nút thử lại", async () => {
    server.use(
      http.get(SEATS_URL, () =>
        HttpResponse.json(
          { code: 500, message: "Lỗi", wsResponse: null },
          { status: 500 },
        ),
      ),
    );
    renderPanel();

    expect(
      await screen.findByText("Không tải được sơ đồ ghế."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });
});

describe("SeatMapPanel — chọn ghế", () => {
  it("ghế trống chọn được, ghế đã đặt bị khoá và nhãn cập nhật", async () => {
    server.use(http.get(SEATS_URL, () => jsonEnvelope(makeSeats())));
    const user = userEvent.setup();
    renderPanel();

    const free = await screen.findByRole("button", { name: "A01" });
    const taken = screen.getByRole("button", { name: "Ghế A02 — đã bị đặt" });
    expect(taken).toBeDisabled();

    expect(
      screen.getByText("chưa có ghế nào", { exact: false }),
    ).toBeInTheDocument();

    await user.click(free);

    expect(useBookingDetailStore.getState().selectedSeats).toEqual([
      { id: "s1", seatCode: "A01" },
    ]);
    // "A01" xuất hiện ở cả nút ghế lẫn dòng "Đang chọn".
    expect(screen.getAllByText("A01", { exact: true }).length).toBeGreaterThan(1);
  });
});
