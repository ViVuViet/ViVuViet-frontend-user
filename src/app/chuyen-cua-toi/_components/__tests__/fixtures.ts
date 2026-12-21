import { COMPLETED_PAGE_SIZE, useTripsStore } from "@/global-states/trips-store";
import type { Trip } from "../../_data/trips";

/* Factory tạo nhanh một thẻ chuyến (view model) với override từng trường. */
export function makeTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: "trip-1",
    code: "BK-1001",
    status: "confirmed",
    time: "08:00 – 14:00",
    duration: "6g 00p",
    dateLabel: "Thứ Năm, 15/01/2026",
    pickup: "Hà Nội",
    dropoff: "Vinh",
    route: "Vinh",
    company: "Nhà xe Phương Nam",
    price: 250000,
    seats: "Ghế A01",
    payNote: "trả tiền mặt",
    ...overrides,
  };
}

/* Đưa store "Chuyến của tôi" về trạng thái ban đầu, tránh rò rỉ giữa các test. */
export function resetTripsStore(): void {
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
    actionErrorByBookingId: {},
  });
}
