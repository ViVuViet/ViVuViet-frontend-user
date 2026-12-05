import type {
  TripResponse,
  TripSeatResponse,
} from "@/api/trip/api/types";

export function makeTrip(overrides: Partial<TripResponse> = {}): TripResponse {
  return {
    id: "trip-1",
    companyId: "company-1",
    companyName: "Nhà xe Phương Nam",
    routeId: "route-1",
    routeCode: "HN-VINH",
    routeName: "Hà Nội - Vinh",
    originAreaId: "city-hn",
    originAreaName: "Hà Nội",
    destinationAreaId: "city-vinh",
    destinationAreaName: "Vinh",
    tripCode: "VC-1001",
    departureAt: "2026-01-15T08:00:00+07:00",
    expectedArrivalAt: "2026-01-15T14:00:00+07:00",
    actualDepartureAt: null,
    actualArrivalAt: null,
    bookingCutoffAt: null,
    baseFareAmount: 250000,
    status: "SCHEDULED",
    salesStatus: "OPEN",
    cancelledAt: null,
    cancellationReason: null,
    cancellationDescription: null,
    createdAt: "2026-01-01T08:00:00+07:00",
    updatedAt: "2026-01-01T08:00:00+07:00",
    ...overrides,
  };
}

export function makeSeat(
  overrides: Partial<TripSeatResponse> = {}
): TripSeatResponse {
  return {
    id: "seat-1",
    seatCode: "A01",
    rowNo: 1,
    columnNo: 1,
    available: true,
    ...overrides,
  };
}