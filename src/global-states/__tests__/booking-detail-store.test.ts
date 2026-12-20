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

import { STORAGE_KEYS } from "@/config/constants/storage";
import { setJSON } from "@/config/storage";
import {
  MAX_SEATS,
  useBookingDetailStore,
} from "../booking-detail-store";
import { useSessionStore } from "../session-store";

function resetStore() {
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

describe("booking-detail-store — đặt chỗ màn chi tiết chuyến", () => {
  beforeEach(resetStore);

  it("submit thiếu dữ liệu trả đủ danh sách việc cần làm và cờ lỗi", () => {
    const result = useBookingDetailStore.getState().submit();

    expect(result).toEqual({ ok: false, needsAuth: false });
    const state = useBookingDetailStore.getState();
    expect(state.status?.type).toBe("error");
    expect(state.status?.issues).toHaveLength(7);
    expect(state.invalid).toMatchObject({
      name: true,
      phone: true,
      pickup: true,
      dropoff: true,
      agree: true,
    });
  });

  it("chấp nhận SĐT có khoảng trắng/dấu chấm nhưng từ chối SĐT sai", () => {
    useBookingDetailStore.setState({
      tripId: "trip-1",
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      values: {
        name: "Nguyễn Văn A",
        phone: "0912 345 678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      agree: true,
    });

    const result = useBookingDetailStore.getState().submit();
    expect(result).toEqual({ ok: false, needsAuth: true });

    useBookingDetailStore.setState({
      values: {
        name: "Nguyễn Văn A",
        phone: "12345",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
    });
    useBookingDetailStore.getState().submit();
    expect(useBookingDetailStore.getState().invalid.phone).toBe(true);
  });

  it("chặn chọn quá MAX_SEATS ghế", () => {
    for (let index = 1; index <= MAX_SEATS; index += 1) {
      useBookingDetailStore.getState().toggleSeat({
        id: `seat-${index}`,
        seatCode: `A0${index}`,
      });
    }

    useBookingDetailStore.getState().toggleSeat({ id: "seat-9", seatCode: "A09" });

    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(
      MAX_SEATS,
    );
    expect(useBookingDetailStore.getState().status?.type).toBe("info");

    useBookingDetailStore.getState().toggleSeat({ id: "seat-1", seatCode: "A01" });
    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(
      MAX_SEATS - 1,
    );
  });

  it("pruneSeats bỏ ghế vừa bị người khác đặt và thông báo mã ghế", () => {
    useBookingDetailStore.setState({
      selectedSeats: [
        { id: "seat-1", seatCode: "A01" },
        { id: "seat-2", seatCode: "A02" },
      ],
    });

    useBookingDetailStore.getState().pruneSeats(["seat-1"]);

    expect(useBookingDetailStore.getState().selectedSeats).toEqual([
      { id: "seat-1", seatCode: "A01" },
    ]);
    expect(useBookingDetailStore.getState().status?.message).toContain("A02");

    useBookingDetailStore.getState().pruneSeats(["seat-1"]);
    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(1);
  });

  it("pruneSeats bỏ qua khi đang giữ đơn của chính mình", () => {
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      pendingBookingId: "booking-1",
    });

    useBookingDetailStore.getState().pruneSeats([]);

    expect(useBookingDetailStore.getState().selectedSeats).toHaveLength(1);
  });

  it("đổi chuyến giữ tên/SĐT nhưng bỏ ghế và địa chỉ của chuyến cũ", () => {
    useBookingDetailStore.setState({
      tripId: "trip-1",
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      agree: true,
    });

    useBookingDetailStore.getState().setTripId("trip-2");

    const state = useBookingDetailStore.getState();
    expect(state.tripId).toBe("trip-2");
    expect(state.selectedSeats).toEqual([]);
    expect(state.values).toEqual({
      name: "Nguyễn Văn A",
      phone: "0912345678",
      pickup: "",
      dropoff: "",
    });
    expect(state.agree).toBe(false);
  });

  it("hydrateSavedContact điền tên/SĐT đã lưu từ /me khi form còn trống", () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Trần Thị B",
      phone: "0987654321",
    });

    useBookingDetailStore.getState().hydrateSavedContact();

    expect(useBookingDetailStore.getState().values).toMatchObject({
      name: "Trần Thị B",
      phone: "0987654321",
    });
  });

  it("hydrateSavedContact không ghi đè tên/SĐT người dùng đã nhập", () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Từ /me",
      phone: "0912345678",
    });
    useBookingDetailStore.setState({
      values: {
        name: "Người Dùng Tự Nhập",
        phone: "",
        pickup: "",
        dropoff: "",
      },
    });

    useBookingDetailStore.getState().hydrateSavedContact();

    expect(useBookingDetailStore.getState().values).toMatchObject({
      name: "Người Dùng Tự Nhập",
      phone: "0912345678",
    });
  });

  it("prefillContact xoá cờ lỗi của ô vừa được điền sẵn", () => {
    useBookingDetailStore.setState({
      invalid: { name: true, phone: true },
    });

    useBookingDetailStore
      .getState()
      .prefillContact({ name: "Nguyễn Văn A", phone: "0912345678" });

    expect(useBookingDetailStore.getState().invalid).toEqual({});
  });

  it("submit hợp lệ khi đã đăng nhập sẽ gọi API giữ ghế và mở modal xác nhận", async () => {
    useSessionStore.setState({
      user: { name: "Nguyễn Văn A", email: "a@x.com" },
    });
    createBookingAPI.mockResolvedValue({ id: "booking-9" });
    useBookingDetailStore.setState({
      tripId: "trip-1",
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      agree: true,
    });

    expect(useBookingDetailStore.getState().submit()).toEqual({ ok: true });
    expect(useBookingDetailStore.getState().submitting).toBe(true);

    await vi.waitFor(() => {
      expect(useBookingDetailStore.getState().pendingBookingId).toBe(
        "booking-9",
      );
    });

    expect(createBookingAPI).toHaveBeenCalledWith(
      expect.objectContaining({
        tripId: "trip-1",
        contactName: "Nguyễn Văn A",
        contactPhone: "0912345678",
        contactEmail: "a@x.com",
        passengers: [
          expect.objectContaining({
            seatId: "seat-1",
            pickupAddress: "12 Lê Lợi",
            dropoffAddress: "45 Quang Trung",
          }),
        ],
      }),
    );
    expect(useBookingDetailStore.getState().status?.type).toBe("success");
  });

  it("cancelFlow xoá PII (tên/SĐT/địa chỉ) và ghế đã chọn khi rời màn", () => {
    useBookingDetailStore.setState({
      tripId: "trip-1",
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      agree: true,
      status: { type: "error", message: "lỗi cũ" },
    });

    useBookingDetailStore.getState().cancelFlow();

    const state = useBookingDetailStore.getState();
    expect(state.values).toEqual({
      name: "",
      phone: "",
      pickup: "",
      dropoff: "",
    });
    expect(state.selectedSeats).toEqual([]);
    expect(state.agree).toBe(false);
    expect(state.status).toBeNull();
  });

  it("sau cancelFlow, guest mở lại cùng chuyến không thấy dữ liệu người trước", () => {
    useBookingDetailStore.setState({
      tripId: "trip-1",
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
    });

    useBookingDetailStore.getState().cancelFlow();
    /* Mở lại đúng chuyến cũ: setTripId early-return nhưng dữ liệu đã bị xoá */
    useBookingDetailStore.getState().setTripId("trip-1");

    expect(useBookingDetailStore.getState().values.name).toBe("");
    expect(useBookingDetailStore.getState().values.phone).toBe("");
  });
});