import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { useTripSeats } = vi.hoisted(() => ({ useTripSeats: vi.fn() }));

vi.mock("@/api/trip/tanstack/use-trip-seats", () => ({ useTripSeats }));

import type { TripSeatResponse } from "@/api/trip/api/types";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";

import { useSeatMap } from "../use-seat-map";

function seat(
  id: string,
  seatCode: string,
  rowNo: number,
  columnNo: number,
  available = true,
): TripSeatResponse {
  return { id, seatCode, rowNo, columnNo, available };
}

function setSeats(data: TripSeatResponse[] | undefined) {
  useTripSeats.mockReturnValue({
    data,
    isPending: data === undefined,
    isError: false,
    refetch: vi.fn(),
  });
}

function resetStore() {
  useBookingDetailStore.setState({ selectedSeats: [], pendingBookingId: null });
}

describe("useSeatMap — sơ đồ ghế chi tiết chuyến", () => {
  beforeEach(() => {
    resetStore();
    useTripSeats.mockReset();
  });

  it("chưa có dữ liệu ⇒ lưới rỗng, không có mẫu cột, nhãn trống", () => {
    setSeats(undefined);
    const { result } = renderHook(() => useSeatMap("trip-1"));

    expect(result.current.template).toBe("");
    expect(result.current.layout.rows).toEqual([]);
    expect(result.current.seatLabel).toBe("chưa có ghế nào");
    expect(result.current.isPending).toBe(true);
  });

  it("dựng mẫu lưới có cột lối đi hẹp giữa hai cột ghế", () => {
    setSeats([
      seat("s1", "A01", 1, 1),
      seat("s2", "A03", 1, 3),
      seat("s3", "B01", 2, 1),
      seat("s4", "B03", 2, 3),
    ]);
    const { result } = renderHook(() => useSeatMap("trip-1"));

    expect(result.current.layout.aisleColumns).toEqual([false, true, false]);
    expect(result.current.template).toBe("1fr var(--aisle-w) 1fr");
    expect(result.current.layout.rows).toHaveLength(2);
  });

  it("nhãn ghế nối mã các ghế đang chọn", () => {
    setSeats([seat("s1", "A01", 1, 1, true), seat("s2", "A02", 1, 2, true)]);
    useBookingDetailStore.setState({
      selectedSeats: [
        { id: "s1", seatCode: "A01" },
        { id: "s2", seatCode: "A02" },
      ],
    });

    const { result } = renderHook(() => useSeatMap("trip-1"));
    expect(result.current.seatLabel).toBe("A01, A02");
  });

  it("tự bỏ ghế đang chọn khi API báo ghế không còn trống", () => {
    setSeats([seat("s1", "A01", 1, 1, false)]);
    useBookingDetailStore.setState({
      selectedSeats: [{ id: "s1", seatCode: "A01" }],
    });

    renderHook(() => useSeatMap("trip-1"));

    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
    expect(useBookingDetailStore.getState().status?.message).toContain("A01");
  });
});
