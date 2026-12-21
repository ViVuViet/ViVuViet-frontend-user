import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/api/types";
import { makeBooking, makeTicket } from "@/test/fixtures/bookings";
import { toTrip } from "@/app/chuyen-cua-toi/_utils/to-trip";
import { COMPLETED_PAGE_SIZE, useTripsStore } from "../trips-store";

/*
 * FE-P02 — xác nhận giữ chỗ: không optimistic CONFIRMED khi API lỗi,
 * ghi lỗi theo thẻ, tải lại danh sách và chặn double-submit (BUG-09/FE-3).
 */
vi.mock("@/api/booking/api/confirm-booking", () => ({
  confirmBookingAPI: vi.fn(),
}));

vi.mock("@/api/booking/api/get-all-my-bookings", () => ({
  getAllMyBookingsAPI: vi.fn(),
}));

import { confirmBookingAPI } from "@/api/booking/api/confirm-booking";
import { getAllMyBookingsAPI } from "@/api/booking/api/get-all-my-bookings";

const confirmMock = vi.mocked(confirmBookingAPI);
const listMock = vi.mocked(getAllMyBookingsAPI);

function resetStore() {
  useTripsStore.setState({
    trips: [toTrip(makeBooking({ id: "b1", status: "HOLDING", viewStatus: "HOLDING" }))],
    tab: "sap-toi",
    search: "",
    routeFilter: "all",
    status: "ready",
    completedVisible: COMPLETED_PAGE_SIZE,
    loadingMore: false,
    cancelTargetId: null,
    cancelProcessing: false,
    confirmingId: null,
    actionError: null,
    actionErrorByBookingId: {},
  });
}

beforeEach(() => {
  resetStore();
  confirmMock.mockReset();
  listMock.mockReset();
});

describe("trips-store — xác nhận giữ chỗ (BUG-09/FE-3)", () => {
  it("confirm thành công thay thẻ bằng dữ liệu API và không còn lỗi", async () => {
    confirmMock.mockResolvedValue(
      makeBooking({ id: "b1", status: "CONFIRMED", viewStatus: "BOOKED" }),
    );

    await useTripsStore.getState().confirmBooking("b1");

    expect(useTripsStore.getState().trips[0].status).toBe("confirmed");
    expect(useTripsStore.getState().confirmingId).toBeNull();
    expect(
      useTripsStore.getState().actionErrorByBookingId["b1"],
    ).toBeNull();
    expect(listMock).not.toHaveBeenCalled();
  });

  it("confirm lỗi 409: không optimistic CONFIRMED, ghi lỗi theo thẻ và refetch danh sách", async () => {
    confirmMock.mockRejectedValue(
      new ApiError(4, "Đơn đã hết hạn giữ chỗ, vui lòng đặt lại", 409),
    );
    listMock.mockResolvedValue([
      makeBooking({ id: "b1", status: "EXPIRED", viewStatus: "EXPIRED" }),
    ]);

    await useTripsStore.getState().confirmBooking("b1");

    const state = useTripsStore.getState();
    expect(state.trips[0].status).toBe("canceled");
    expect(state.trips[0].statusLabel).toBe("Hết hạn giữ chỗ");
    expect(state.actionErrorByBookingId["b1"]).toBe(
      "Đơn đã hết hạn giữ chỗ, vui lòng đặt lại",
    );
    expect(state.actionError).toBe("Đơn đã hết hạn giữ chỗ, vui lòng đặt lại");
    expect(state.confirmingId).toBeNull();
    expect(listMock).toHaveBeenCalledTimes(1);
  });

  it("bấm xác nhận hai lần liên tiếp chỉ gọi API một lần (double-submit)", async () => {
    let release!: (value: typeof bookings) => void;
    const bookings = makeBooking({ id: "b1", status: "CONFIRMED", viewStatus: "BOOKED" });
    confirmMock.mockReturnValue(
      new Promise<typeof bookings>((resolve) => {
        release = resolve;
      }),
    );

    const first = useTripsStore.getState().confirmBooking("b1");
    await useTripsStore.getState().confirmBooking("b1");
    release(bookings);
    await first;

    expect(confirmMock).toHaveBeenCalledTimes(1);
  });

  it("retry sau lỗi: xoá lỗi của thẻ trước khi gọi lại, thành công thì thẻ hết lỗi", async () => {
    confirmMock.mockRejectedValueOnce(
      new ApiError(4, "Không thể xác nhận, vui lòng thử lại", 409),
    );
    await useTripsStore.getState().confirmBooking("b1");
    expect(
      useTripsStore.getState().actionErrorByBookingId["b1"],
    ).toBe("Không thể xác nhận, vui lòng thử lại");

    confirmMock.mockResolvedValue(
      makeBooking({ id: "b1", status: "CONFIRMED", viewStatus: "BOOKED" }),
    );
    await useTripsStore.getState().confirmBooking("b1");

    const state = useTripsStore.getState();
    expect(state.trips[0].status).toBe("confirmed");
    expect(state.actionErrorByBookingId["b1"]).toBeNull();
    expect(state.actionError).toBeNull();
  });

  it("loadBookings thành công xoá toàn bộ lỗi theo thẻ", async () => {
    useTripsStore.setState({
      actionErrorByBookingId: { b1: "lỗi cũ", b2: "lỗi khác" },
    });
    listMock.mockResolvedValue([
      makeBooking({ id: "b1", status: "CONFIRMED" }),
    ]);

    await useTripsStore.getState().loadBookings();

    expect(useTripsStore.getState().actionErrorByBookingId).toEqual({});
    expect(useTripsStore.getState().status).toBe("ready");
  });

  it("refetch sau confirm lỗi chỉ thay danh sách, giữ nguyên lỗi thẻ đang hiển thị", async () => {
    confirmMock.mockRejectedValue(
      new ApiError(4, "Đơn đã hết hạn giữ chỗ, vui lòng đặt lại", 409),
    );
    listMock.mockResolvedValue([
      makeBooking({
        id: "b1",
        status: "EXPIRED",
        viewStatus: "EXPIRED",
        tickets: [makeTicket({ seatCode: "A01" })],
      }),
    ]);

    await useTripsStore.getState().confirmBooking("b1");

    const state = useTripsStore.getState();
    expect(state.trips).toHaveLength(1);
    expect(state.trips[0].payNote).toBe("chưa thanh toán");
    expect(state.actionErrorByBookingId["b1"]).toBe(
      "Đơn đã hết hạn giữ chỗ, vui lòng đặt lại",
    );
  });
});
