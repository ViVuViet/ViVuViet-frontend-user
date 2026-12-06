"use client";

import { useMemo } from "react";
import { selectTripsFiltering, useTripsStore } from "@/global-states/trips-store";

/*
 * Gom state bộ lọc của màn "Chuyến của tôi": từ khóa, tuyến đang lọc, trạng
 * thái đang lọc, danh sách tuyến gợi ý và các action đặt lại/đổi bộ lọc.
 */
export function useTripFilters() {
  const trips = useTripsStore((state) => state.trips);
  const search = useTripsStore((state) => state.search);
  const routeFilter = useTripsStore((state) => state.routeFilter);
  const filtering = useTripsStore(selectTripsFiltering);
  const setSearch = useTripsStore((state) => state.setSearch);
  const setRouteFilter = useTripsStore((state) => state.setRouteFilter);
  const resetFilters = useTripsStore((state) => state.resetFilters);

  /* Tuyến gợi ý lấy từ chính các chuyến đã đặt */
  const routeOptions = useMemo(() => {
    const names = new Set<string>();
    for (const trip of trips) if (trip.route) names.add(trip.route);
    return [...names].sort((a, b) => a.localeCompare(b, "vi"));
  }, [trips]);

  return {
    search,
    routeFilter,
    filtering,
    routeOptions,
    setSearch,
    setRouteFilter,
    resetFilters,
  };
}
