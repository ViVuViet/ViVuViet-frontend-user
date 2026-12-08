import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useBookingFormStore } from "../booking-form-store";
import { useSearchFiltersStore } from "../search-filters-store";

function resetStore() {
  useBookingFormStore.setState({
    origin: "",
    destination: "",
    originAreaId: null,
    destinationAreaId: null,
    date: null,
    invalidField: null,
    status: null,
    swapping: false,
    prefillId: 0,
  });
}

describe("booking-form-store — form đặt xe trang chủ", () => {
  beforeEach(() => {
    resetStore();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("gõ tay điểm đi sẽ xoá areaId cũ và lỗi của chính ô đó", () => {
    const store = useBookingFormStore.getState();
    store.pickOrigin({ id: "city-hn", parentId: null, code: "HN", name: "Hà Nội", type: "city" });
    useBookingFormStore.setState({
      invalidField: "origin",
      status: { type: "error", message: "lỗi cũ" },
    });

    useBookingFormStore.getState().setOrigin("Hà");

    const state = useBookingFormStore.getState();
    expect(state.origin).toBe("Hà");
    expect(state.originAreaId).toBeNull();
    expect(state.invalidField).toBeNull();
    expect(state.status).toBeNull();
  });

  it("chặn tìm chuyến khi thiếu điểm đi và trả đúng field lỗi", () => {
    const result = useBookingFormStore.getState().startSearch();

    expect(result).toEqual({ ok: false, field: "origin" });
    expect(useBookingFormStore.getState().invalidField).toBe("origin");
    expect(useBookingFormStore.getState().status).toMatchObject({
      type: "error",
      message: "Vui lòng nhập điểm đi.",
    });
  });

  it("chặn khi điểm đi trùng điểm đến (khác hoa thường)", () => {
    useBookingFormStore.setState({
      origin: "Hà Nội",
      destination: " hà nội ",
      date: "2026-01-20",
    });

    expect(useBookingFormStore.getState().startSearch()).toEqual({
      ok: false,
      field: "destination",
    });
  });

  it("mặc định ngày mai khi chưa chọn ngày và tạo query đúng", () => {
    useBookingFormStore.setState({
      origin: " Hà Nội ",
      destination: "Vinh",
      originAreaId: "city-hn",
      destinationAreaId: "city-vinh",
      date: null,
    });

    const result = useBookingFormStore.getState().startSearch();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const params = new URLSearchParams(result.query);
    expect(params.get("from")).toBe("Hà Nội");
    expect(params.get("to")).toBe("Vinh");
    expect(params.get("date")).toBe("2026-01-16");
    expect(params.get("fromId")).toBe("city-hn");
    expect(params.get("toId")).toBe("city-vinh");
    expect(useBookingFormStore.getState().invalidField).toBeNull();
    expect(useBookingFormStore.getState().status).toBeNull();
  });

  it("không gửi fromId/toId khi người dùng gõ tự do", () => {
    useBookingFormStore.setState({
      origin: "Hà Nội",
      destination: "Vinh",
      originAreaId: null,
      destinationAreaId: null,
      date: "2026-01-20",
    });

    const result = useBookingFormStore.getState().startSearch();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const params = new URLSearchParams(result.query);
    expect(params.has("fromId")).toBe(false);
    expect(params.has("toId")).toBe(false);
  });

  it("BUG-CUS-16: tìm chuyến mới đưa bộ lọc kết quả về mặc định", () => {
    useSearchFiltersStore.setState({
      sort: "gia",
      timeFrom: 480,
      timeTo: 600,
      page: 3,
    });

    useBookingFormStore.setState({
      origin: "Hà Nội",
      destination: "Vinh",
      date: "2026-01-20",
    });

    const result = useBookingFormStore.getState().startSearch();
    expect(result.ok).toBe(true);

    const filters = useSearchFiltersStore.getState();
    expect(filters.sort).toBe("gio");
    expect(filters.timeFrom).toBe(0);
    expect(filters.timeTo).toBe(1440);
    expect(filters.page).toBe(1);
  });

  it("đổi chiều tuyến hoán đổi điểm đi/đến, id và tự tắt trạng thái swapping", () => {
    useBookingFormStore.setState({
      origin: "Hà Nội",
      destination: "Vinh",
      originAreaId: "city-hn",
      destinationAreaId: "city-vinh",
    });

    useBookingFormStore.getState().swapRoute();

    let state = useBookingFormStore.getState();
    expect(state.origin).toBe("Vinh");
    expect(state.destination).toBe("Hà Nội");
    expect(state.originAreaId).toBe("city-vinh");
    expect(state.destinationAreaId).toBe("city-hn");
    expect(state.swapping).toBe(true);
    expect(state.status?.message).toContain("Đã đổi chiều");

    vi.advanceTimersByTime(320);
    state = useBookingFormStore.getState();
    expect(state.swapping).toBe(false);
  });

  it("requestPrefill điền tuyến và tăng prefillId, xoá lỗi", () => {
    useBookingFormStore.setState({ invalidField: "date" });

    useBookingFormStore.getState().requestPrefill({
      from: "Hà Nội",
      to: "Vinh",
      fromId: "city-hn",
      toId: "city-vinh",
    });

    const state = useBookingFormStore.getState();
    expect(state.origin).toBe("Hà Nội");
    expect(state.destination).toBe("Vinh");
    expect(state.originAreaId).toBe("city-hn");
    expect(state.prefillId).toBe(1);
    expect(state.invalidField).toBeNull();
    expect(state.status?.type).toBe("info");
  });
});