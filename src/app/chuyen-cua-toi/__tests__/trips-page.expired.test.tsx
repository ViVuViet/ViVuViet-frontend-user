import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import type { BookingResponse } from "@/api/booking/api/types";
import { COMPLETED_PAGE_SIZE, useTripsStore } from "@/global-states/trips-store";
import { makeBooking } from "@/test/fixtures/bookings";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { TripsPage } from "../_components/trips-page";

/*
 * FE-P02 — đơn quá hạn giữ chỗ trên trang "Chuyến của tôi" (BUG-09/FE-3):
 * thẻ hiện "Hết hạn giữ chỗ", không còn nút xác nhận/hủy.
 */
const BOOKINGS_URL = "http://localhost:8080/me/bookings";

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

describe("TripsPage — đơn hết hạn giữ chỗ (BUG-09/FE-3)", () => {
  it("đơn viewStatus EXPIRED hiện 'Hết hạn giữ chỗ' ở tab đã hủy và không có nút thao tác", async () => {
    serveBookings([
      makeBooking({ id: "b-exp", bookingCode: "BK-EXP", status: "EXPIRED", viewStatus: "EXPIRED" }),
    ]);
    const user = userEvent.setup();

    render(<TripsPage />);

    const canceledTab = await screen.findByRole("tab", { name: /Đã hủy/ });
    await waitFor(() =>
      expect(within(canceledTab).getByText("1")).toBeInTheDocument(),
    );
    await user.click(canceledTab);

    expect(await screen.findByText("Hết hạn giữ chỗ")).toBeInTheDocument();
    expect(screen.getByText(/BK-EXP/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Xác nhận" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hủy vé" })).not.toBeInTheDocument();
    expect(screen.getByText(/· chưa thanh toán/)).toBeInTheDocument();
  });

  it("đơn HOLDING còn hạn hiển thị nút Xác nhận và đồng hồ giữ chỗ", async () => {
    const holdExpiresAt = new Date(Date.now() + 4 * 60_000).toISOString();
    serveBookings([
      makeBooking({
        id: "b-hold",
        bookingCode: "BK-HOLD",
        status: "HOLDING",
        viewStatus: "HOLDING",
        holdExpiresAt,
      }),
    ]);

    render(<TripsPage />);

    await screen.findByRole("button", { name: "Xác nhận" });
    expect(screen.getByRole("timer")).toHaveTextContent(/Giữ chỗ còn 0[0-4]:\d{2}/);
    expect(screen.getByText("Chờ xác nhận")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Hủy vé" })).toBeEnabled(),
    );
  });

  it("đơn HOLDING nhưng hạn giữ chỗ đã qua (lazy expire ở server) → thẻ tự vô hiệu nút", async () => {
    serveBookings([
      makeBooking({
        id: "b-lazy",
        bookingCode: "BK-LAZY",
        status: "HOLDING",
        viewStatus: "HOLDING",
        holdExpiresAt: "2020-01-15T10:05:00+07:00",
      }),
    ]);

    render(<TripsPage />);

    await screen.findByText("Hết hạn giữ chỗ");
    expect(screen.getByRole("button", { name: "Xác nhận" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hủy vé" })).toBeDisabled();
  });
});
