import { describe, expect, it } from "vitest";

import { makeBooking, makeTicket } from "@/test/fixtures/bookings";

import { toTrip } from "../to-trip";

function withTripStatus(status: string) {
  return makeBooking({
    trip: { ...makeBooking().trip, status: status as never },
  });
}

describe("toTrip — biên trạng thái và dữ liệu vé", () => {
  it("suy trạng thái hiển thị từ trạng thái đơn và trạng thái chuyến", () => {
    expect(toTrip(makeBooking({ status: "CANCELLED" })).status).toBe("canceled");
    expect(toTrip(makeBooking({ status: "EXPIRED" })).status).toBe("canceled");
    expect(toTrip(makeBooking({ status: "HOLDING" })).status).toBe("pending");
    expect(toTrip(withTripStatus("IN_PROGRESS")).status).toBe("ongoing");
    expect(toTrip(withTripStatus("COMPLETED")).status).toBe("done");
    expect(toTrip(withTripStatus("TERMINATED")).status).toBe("done");
    expect(toTrip(withTripStatus("SCHEDULED")).status).toBe("confirmed");
  });

  it("đơn đã hủy ưu tiên hơn trạng thái chuyến đang chạy", () => {
    const trip = toTrip(
      makeBooking({
        status: "CANCELLED",
        trip: { ...makeBooking().trip, status: "IN_PROGRESS" },
      }),
    );
    expect(trip.status).toBe("canceled");
  });

  it("không vé ⇒ 'Chưa có ghế'; nhiều vé nối bằng dấu phẩy", () => {
    expect(toTrip(makeBooking({ tickets: [] })).seats).toBe("Chưa có ghế");
    expect(
      toTrip(
        makeBooking({
          tickets: [
            makeTicket({ seatCode: "A01" }),
            makeTicket({ id: "t2", seatCode: "A02" }),
          ],
        }),
      ).seats,
    ).toBe("Ghế A01, A02");
  });

  it("địa chỉ đón/trả lấy từ vé đầu, fallback theo khu vực chuyến khi rỗng", () => {
    const withTicket = toTrip(
      makeBooking({
        tickets: [
          makeTicket({
            pickupAddress: "12 Lê Lợi",
            dropoffAddress: "45 Quang Trung",
          }),
        ],
      }),
    );
    expect(withTicket.pickup).toBe("12 Lê Lợi");
    expect(withTicket.dropoff).toBe("45 Quang Trung");

    const emptyTicket = toTrip(
      makeBooking({
        tickets: [makeTicket({ pickupAddress: "", dropoffAddress: "" })],
      }),
    );
    expect(emptyTicket.pickup).toBe("Hà Nội");
    expect(emptyTicket.dropoff).toBe("Vinh");

    expect(toTrip(makeBooking({ tickets: [] })).pickup).toBe("Hà Nội");
  });

  it("thời gian hỏng ⇒ --:-- và nhãn rỗng nhưng không vỡ", () => {
    const trip = toTrip(
      makeBooking({
        trip: {
          ...makeBooking().trip,
          departureAt: "abc",
          expectedArrivalAt: "abc",
        },
      }),
    );
    expect(trip.time).toBe("--:-- – --:--");
    expect(trip.duration).toBe("");
    expect(trip.dateLabel).toBe("");
  });

  it("đơn hủy có nhắc hoàn tiền và ghi chú chưa thanh toán", () => {
    const canceled = toTrip(makeBooking({ status: "CANCELLED" }));
    expect(canceled.alert?.tone).toBe("green");
    expect(canceled.payNote).toContain("chưa thanh toán");
    expect(toTrip(makeBooking()).alert).toBeUndefined();
  });
});
