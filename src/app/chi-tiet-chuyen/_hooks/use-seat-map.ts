"use client";

import { useEffect, useMemo } from "react";
import { useTripSeats } from "@/api/trip/tanstack/use-trip-seats";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import { toSeatLayout } from "../_utils/to-seat-layout";

/* Cột lối đi hẹp cố định, cột ghế chia đều — khớp cấu hình lưới ở admin. */
function gridTemplate(aisleColumns: boolean[]): string {
  return aisleColumns
    .map((isAisle) => (isAisle ? "var(--aisle-w)" : "1fr"))
    .join(" ");
}

/*
 * Logic sơ đồ ghế: tải sơ đồ từ API, dựng lưới, bỏ khỏi lựa chọn những ghế vừa
 * bị người khác giữ/đặt và câu mô tả ghế đang chọn.
 */
export function useSeatMap(tripId: string) {
  const selectedSeats = useBookingDetailStore((state) => state.selectedSeats);
  const pendingBookingId = useBookingDetailStore(
    (state) => state.pendingBookingId,
  );
  const pruneSeats = useBookingDetailStore((state) => state.pruneSeats);
  const { data, isPending, isError, refetch } = useTripSeats(tripId);

  /* Ghế vừa bị giữ/đặt ở nơi khác thì bỏ khỏi lựa chọn hiện tại */
  useEffect(() => {
    if (!data) return;
    pruneSeats(
      data.filter((seat) => seat.available).map((seat) => seat.id),
    );
  }, [data, pendingBookingId, pruneSeats]);

  const layout = useMemo(() => toSeatLayout(data ?? []), [data]);
  const template = useMemo(
    () => gridTemplate(layout.aisleColumns),
    [layout.aisleColumns]
  );

  const seatLabel = selectedSeats.length
    ? selectedSeats.map((seat) => seat.seatCode).join(", ")
    : "chưa có ghế nào";

  return {
    selectedSeats,
    layout,
    template,
    seatLabel,
    isPending,
    isError,
    refetch,
  };
}
