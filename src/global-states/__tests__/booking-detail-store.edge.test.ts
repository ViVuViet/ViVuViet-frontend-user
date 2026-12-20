import { beforeEach, describe, expect, it, vi } from "vitest";

const { createBookingAPI, cancelBookingAPI } = vi.hoisted(() => ({
  createBookingAPI: vi.fn(),
  cancelBookingAPI: vi.fn(),
}));

vi.mock("@/api/booking/api/create-booking", () => ({ createBookingAPI }));
vi.mock("@/api/booking/api/confirm-booking", () => ({
  confirmBookingAPI: vi.fn(),
}));
vi.mock("@/api/booking/api/cancel-booking", () => ({ cancelBookingAPI }));

import { MAX_SEATS, useBookingDetailStore } from "../booking-detail-store";
import { useSessionStore } from "../session-store";

const VALID_VALUES = {
  name: "Nguyễn Văn A",
  phone: "0912345678",
  pickup: "12 Lê Lợi",
  dropoff: "45 Quang Trung",
};

function reset() {
  useBookingDetailStore.setState({
    tripId: null,
    selectedSeats: [],
    values: { name: "", phone: "", pickup: "", dropoff: "" },
    agree: false,
    invalid: {},
    status: null,
    submitting: false,
    totalLoading: false,
    pendingBookingId: null,
    confirming: false,
    confirmError: null,
  });
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  createBookingAPI.mockReset();
  cancelBookingAPI.mockReset();
}

function readyForSubmit(overrides: Record<string, unknown> = {}) {
  useBookingDetailStore.setState({
    tripId: "trip-1",
    selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
    values: { ...VALID_VALUES },
    agree: true,
    ...overrides,
  });
}

describe("booking-detail-store — biên bổ sung", () => {
  beforeEach(reset);

  it("chuẩn hoá SĐT: chấp nhận +84 và dấu phân cách, từ chối thiếu số 0 đầu", () => {
    readyForSubmit({ values: { ...VALID_VALUES, phone: "+84 912 345 678" } });
    expect(useBookingDetailStore.getState().submit()).toEqual({
      ok: false,
      needsAuth: true,
    });

    readyForSubmit({ values: { ...VALID_VALUES, phone: "912345678" } });
    useBookingDetailStore.getState().submit();
    expect(useBookingDetailStore.getState().invalid.phone).toBe(true);

    readyForSubmit({ values: { ...VALID_VALUES, phone: "09123456789" } });
    useBookingDetailStore.getState().submit();
    expect(useBookingDetailStore.getState().invalid.phone).toBe(true);
  });

  it("đánh dấu lỗi khi tên < 2 ký tự hoặc địa chỉ < 5 ký tự", () => {
    readyForSubmit({
      values: {
        name: "A",
        phone: "0912345678",
        pickup: "12",
        dropoff: "45",
      },
    });

    expect(useBookingDetailStore.getState().submit()).toEqual({
      ok: false,
      needsAuth: false,
    });
    expect(useBookingDetailStore.getState().invalid).toMatchObject({
      name: true,
      pickup: true,
      dropoff: true,
    });
  });

  it("toggleSeat bỏ chọn ghế đã chọn và xoá thông báo lỗi", () => {
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      status: { type: "error", message: "lỗi cũ" },
    });

    useBookingDetailStore
      .getState()
      .toggleSeat({ id: "seat-1", seatCode: "A01" });

    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
    expect(useBookingDetailStore.getState().status).toBeNull();
  });

  it("pruneSeats không đổi gì khi mọi ghế còn trống", () => {
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
    });

    useBookingDetailStore.getState().pruneSeats(["seat-1", "seat-2"]);

    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(1);
    expect(useBookingDetailStore.getState().status).toBeNull();
  });

  it("pruneSeats giữ nguyên thông báo lỗi đang hiển thị khi bỏ ghế", () => {
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      status: { type: "error", message: "lỗi cũ" },
    });

    useBookingDetailStore.getState().pruneSeats([]);

    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
    expect(useBookingDetailStore.getState().status).toEqual({
      type: "error",
      message: "lỗi cũ",
    });
  });

  it("setField xoá cờ lỗi của chính ô đó", () => {
    useBookingDetailStore.setState({ invalid: { pickup: true } });
    useBookingDetailStore.getState().setField("pickup", "12 Lê Lợi");
    expect(useBookingDetailStore.getState().invalid.pickup).toBe(false);
  });

  it("setTripId cùng chuyến không reset dữ liệu đang nhập", () => {
    readyForSubmit();
    useBookingDetailStore.getState().setTripId("trip-1");

    const state = useBookingDetailStore.getState();
    expect(state.selectedSeats).toHaveLength(1);
    expect(state.agree).toBe(true);
  });

  it("chọn đủ MAX_SEATS ghế rồi chọn thêm bị chặn", () => {
    for (let index = 1; index <= MAX_SEATS; index += 1) {
      useBookingDetailStore
        .getState()
        .toggleSeat({ id: `seat-${index}`, seatCode: `A0${index}` });
    }

    useBookingDetailStore
      .getState()
      .toggleSeat({ id: "seat-extra", seatCode: "A99" });

    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(
      MAX_SEATS,
    );
    expect(useBookingDetailStore.getState().status?.type).toBe("info");
  });
});
