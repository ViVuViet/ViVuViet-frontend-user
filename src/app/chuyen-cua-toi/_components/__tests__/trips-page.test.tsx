import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import type { BookingResponse } from "@/api/booking/api/types";
import { COMPLETED_PAGE_SIZE, useTripsStore } from "@/global-states/trips-store";
import { makeBooking } from "@/test/fixtures/bookings";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { TripsPage } from "../trips-page";

const BOOKINGS_URL = "http://localhost:8080/me/bookings";

/* Đơn đặt vé đang di chuyển (trip IN_PROGRESS) — dữ liệu cho tab "Đang đi". */
function ongoingBooking(
  id: string,
  overrides: Partial<BookingResponse> = {},
): BookingResponse {
  const base = makeBooking();
  return makeBooking({
    id,
    bookingCode: `BK-${id}`,
    trip: { ...base.trip, id: `trip-${id}`, status: "IN_PROGRESS" },
    ...overrides,
  });
}

function serveBookings(content: BookingResponse[]) {
  server.use(
    http.get(BOOKINGS_URL, () =>
      jsonEnvelope({
        content,
        page: 0,
        size: 100,
        totalElements: content.length,
        totalPages: 1,
        first: true,
        last: true,
      }),
    ),
  );
}

function resetTripsStore() {
  useTripsStore.setState({
    trips: [],
    tab: "sap-toi",
    search: "",
    routeFilter: "all",
    status: "loading",
    completedVisible: COMPLETED_PAGE_SIZE,
    loadingMore: false,
    cancelTargetId: null,
    cancelProcessing: false,
    confirmingId: null,
    actionError: null,
  });
}

beforeEach(() => {
  resetTripsStore();
});

describe("TripsPage — tab 'Đang đi'", () => {
  it("hiển thị danh sách chuyến đang di chuyển khi count > 0 (hồi quy: panel từng luôn rỗng)", async () => {
    serveBookings([ongoingBooking("b1"), ongoingBooking("b2")]);
    const user = userEvent.setup();

    render(<TripsPage />);

    const tab = await screen.findByRole("tab", { name: /Đang đi/ });
    await waitFor(() => expect(within(tab).getByText("2")).toBeInTheDocument());
    await user.click(tab);

    const cards = await screen.findAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(screen.getByText(/BK-b1/)).toBeInTheDocument();
    expect(screen.getByText(/BK-b2/)).toBeInTheDocument();
    expect(
      screen.queryByText("Không có chuyến đang di chuyển"),
    ).not.toBeInTheDocument();
  });

  it("chỉ hiển thị tab rỗng khi thật sự không có chuyến đang di chuyển", async () => {
    serveBookings([makeBooking()]);
    const user = userEvent.setup();

    render(<TripsPage />);

    const tab = await screen.findByRole("tab", { name: /Đang đi/ });
    await waitFor(() => expect(within(tab).getByText("0")).toBeInTheDocument());
    await user.click(tab);

    expect(
      await screen.findByText("Không có chuyến đang di chuyển"),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("lọc không khớp trong tab 'Đang đi' hiển thị empty state của bộ lọc", async () => {
    serveBookings([ongoingBooking("b1")]);
    const user = userEvent.setup();

    render(<TripsPage />);

    const tab = await screen.findByRole("tab", { name: /Đang đi/ });
    await waitFor(() => expect(within(tab).getByText("1")).toBeInTheDocument());
    await user.click(tab);
    expect(await screen.findAllByRole("article")).toHaveLength(1);

    await user.type(screen.getByLabelText("Tìm chuyến"), "khong-khop");

    expect(
      await screen.findByText("Không tìm thấy chuyến phù hợp"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Không có chuyến đang di chuyển"),
    ).not.toBeInTheDocument();
  });
});