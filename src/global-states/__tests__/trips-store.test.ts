import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { toTrip } from "@/app/chuyen-cua-toi/_utils/to-trip";
import { makeBooking } from "@/test/fixtures/bookings";
import {
  COMPLETED_PAGE_SIZE,
  matchTrip,
  selectTripsFiltering,
  tripsOfTab,
  useTripsStore,
} from "../trips-store";

function confirmedTrip(id: string) {
  return toTrip(makeBooking({ id, bookingCode: `BK-${id}` }));
}

function doneTrip(id: string) {
  return toTrip(
    makeBooking({
      id,
      bookingCode: `BK-${id}`,
      trip: { ...makeBooking().trip, status: "COMPLETED" },
    }),
  );
}

function resetStore() {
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

describe("trips-store — helper thuần", () => {
  it("chia tab theo trạng thái hiển thị", () => {
    const trips = [
      confirmedTrip("1"),
      toTrip(makeBooking({ id: "2", status: "HOLDING" })),
      toTrip(
        makeBooking({
          id: "3",
          trip: { ...makeBooking().trip, status: "IN_PROGRESS" },
        }),
      ),
      doneTrip("4"),
      toTrip(makeBooking({ id: "5", status: "CANCELLED" })),
    ];

    expect(tripsOfTab(trips, "sap-toi").map((t) => t.id)).toEqual(["1", "2"]);
    expect(tripsOfTab(trips, "dang-di").map((t) => t.id)).toEqual(["3"]);
    expect(tripsOfTab(trips, "hoan-thanh").map((t) => t.id)).toEqual(["4"]);
    expect(tripsOfTab(trips, "da-huy").map((t) => t.id)).toEqual(["5"]);
  });

  it("tìm kiếm không phân biệt hoa thường trên mã/tuyến/hãng/địa chỉ", () => {
    const trip = confirmedTrip("1");

    expect(matchTrip(trip, "bk-1", "all")).toBe(true);
    expect(matchTrip(trip, "vinh", "all")).toBe(true);
    expect(matchTrip(trip, "phương nam", "all")).toBe(true);
    expect(matchTrip(trip, "quang trung", "all")).toBe(true);
    expect(matchTrip(trip, "không có", "all")).toBe(false);
    expect(matchTrip(trip, "  ", "all")).toBe(true);
  });

  it("lọc theo tuyến chính xác", () => {
    const trip = confirmedTrip("1");
    expect(matchTrip(trip, "", "Vinh")).toBe(true);
    expect(matchTrip(trip, "", "Hà Nội")).toBe(false);
  });

  it("cờ đang lọc đúng", () => {
    expect(selectTripsFiltering({ search: "  ", routeFilter: "all" })).toBe(
      false,
    );
    expect(selectTripsFiltering({ search: "a", routeFilter: "all" })).toBe(
      true,
    );
    expect(selectTripsFiltering({ search: "", routeFilter: "Vinh" })).toBe(
      true,
    );
  });
});

describe("trips-store — phân trang hoàn thành", () => {
  beforeEach(() => {
    resetStore();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("tải thêm theo lô và dừng ở tổng số chuyến hoàn thành", () => {
    useTripsStore.setState({
      trips: Array.from({ length: 12 }, (_, index) => doneTrip(String(index))),
      status: "ready",
      completedVisible: COMPLETED_PAGE_SIZE,
    });

    useTripsStore.getState().loadMoreCompleted();
    expect(useTripsStore.getState().loadingMore).toBe(true);
    vi.advanceTimersByTime(600);
    expect(useTripsStore.getState().completedVisible).toBe(10);

    useTripsStore.getState().loadMoreCompleted();
    vi.advanceTimersByTime(600);
    expect(useTripsStore.getState().completedVisible).toBe(12);

    useTripsStore.getState().loadMoreCompleted();
    expect(useTripsStore.getState().loadingMore).toBe(false);
  });

  it("không tải thêm khi danh sách chưa sẵn sàng", () => {
    useTripsStore.setState({ status: "error", trips: [doneTrip("1")] });
    useTripsStore.getState().loadMoreCompleted();
    expect(useTripsStore.getState().loadingMore).toBe(false);
  });

  it("BUG-CUS-15: reset xoá danh sách chuyến và đưa về trạng thái loading", () => {
    useTripsStore.setState({
      trips: [confirmedTrip("1")],
      status: "ready",
      search: "vinh",
      routeFilter: "Vinh",
      tab: "da-huy",
      cancelTargetId: "1",
    });

    useTripsStore.getState().reset();

    const state = useTripsStore.getState();
    expect(state.trips).toEqual([]);
    expect(state.status).toBe("loading");
    expect(state.search).toBe("");
    expect(state.routeFilter).toBe("all");
    expect(state.tab).toBe("sap-toi");
    expect(state.cancelTargetId).toBeNull();
  });
});