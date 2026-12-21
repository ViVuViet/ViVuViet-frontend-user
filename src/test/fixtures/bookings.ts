import type {
  BookingResponse,
  TicketResponse,
} from "@/api/booking/api/types";

export function makeTicket(overrides: Partial<TicketResponse> = {}): TicketResponse {
  return {
    id: "ticket-1",
    ticketCode: "TK-1",
    passengerName: "Nguyễn Văn A",
    passengerPhone: "0912345678",
    pickupAddress: "12 Lê Lợi, Hà Nội",
    dropoffAddress: "45 Quang Trung, Vinh",
    seatId: "seat-1",
    seatCode: "A01",
    fareAmount: 250000,
    paymentCollected: null,
    collectedAmount: null,
    collectedAt: null,
    collectedBy: null,
    status: "CONFIRMED",
    passengerTripStatus: "WAITING_PICKUP",
    createdAt: "2026-01-10T08:00:00+07:00",
    ...overrides,
  };
}

export function makeBooking(
  overrides: Partial<BookingResponse> = {}
): BookingResponse {
  return {
    id: "booking-1",
    tripId: "trip-1",
    trip: {
      id: "trip-1",
      tripCode: "VC-1001",
      status: "SCHEDULED",
      departureAt: "2026-01-15T08:00:00+07:00",
      expectedArrivalAt: "2026-01-15T14:00:00+07:00",
      companyId: "company-1",
      companyName: "Nhà xe Phương Nam",
      routeId: "route-1",
      routeCode: "HN-VINH",
      routeName: "Hà Nội - Vinh",
      originAreaId: "city-hn",
      originAreaName: "Hà Nội",
      destinationAreaId: "city-vinh",
      destinationAreaName: "Vinh",
    },
    bookingCode: "BK-1001",
    contactName: "Nguyễn Văn A",
    contactPhone: "0912345678",
    contactEmail: "a@example.com",
    status: "CONFIRMED",
    viewStatus: null,
    holdExpiresAt: null,
    quotedTotalAmount: 250000,
    currency: "VND",
    confirmedAt: "2026-01-10T08:05:00+07:00",
    cancelledAt: null,
    cancellationReason: null,
    createdAt: "2026-01-10T08:00:00+07:00",
    updatedAt: "2026-01-10T08:05:00+07:00",
    tickets: [makeTicket()],
    ...overrides,
  };
}