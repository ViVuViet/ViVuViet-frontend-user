"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useTrip } from "@/api/trip/tanstack/use-trip";
import { useTripSeatsAvailability } from "@/api/trip/tanstack/use-trip-seats-availability";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";

/*
 * Đọc ?trip=, tải chuyến và tình trạng ghế từ API, đồng thời ghi nhận chuyến
 * đang chọn vào store để luồng đặt chỗ biết giữ ghế cho chuyến nào.
 */
export function useDetailContent() {
  const searchParams = useSearchParams();
  const tripId = (searchParams.get("trip") || "").trim();
  const { data: trip, isPending, isError, refetch } = useTrip(tripId);
  const seatsQuery = useTripSeatsAvailability(tripId ? [tripId] : []);
  const setTripId = useBookingDetailStore((state) => state.setTripId);

  /* Ghi nhận chuyến đang chọn để luồng đặt chỗ biết giữ ghế cho chuyến nào */
  useEffect(() => {
    setTripId(tripId || null);
  }, [tripId, setTripId]);

  return {
    tripId,
    trip,
    isPending,
    isError,
    refetch,
    seatsAvailability: seatsQuery.availability,
  };
}
