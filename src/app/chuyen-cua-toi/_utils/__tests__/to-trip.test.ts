import { describe, expect, it } from "vitest";

import { makeBooking, makeTicket } from "@/test/fixtures/bookings";
import { companyInitials } from "../company-initials";
import { toTrip } from "../to-trip";

describe("toTrip — map đặt vé sang thẻ chuyến của tôi", () => {
  it("map vé đã xác nhận, ghế và giá", () => {
    const trip = toTrip(makeBooking());

    expect(trip.id).toBe("booking-1");
    expect(trip.code).toBe("BK-1001");
    expect(trip.status).toBe("confirmed");
    expect(trip.time).toBe("08:00 – 14:00");
    expect(trip.duration).toBe("6g 00p");
    expect(trip.dateLabel).toBe("Thứ Năm, 15/01/2026");
    expect(trip.pickup).toBe("12 Lê Lợi, Hà Nội");
    expect(trip.dropoff).toBe("45 Quang Trung, Vinh");
    expect(trip.price).toBe(250000);
    expect(trip.seats).toBe("Ghế A01");
    expect(trip.alert).toBeUndefined();
  });

  it("ưu tiên địa chỉ vé, fallback địa danh chuyến khi vé trống", () => {
    const trip = toTrip(
      makeBooking({
        tickets: [
          makeTicket({
            pickupAddress: "",
            dropoffAddress: "",
            seatCode: "B02",
          }),
        ],
      }),
    );
    expect(trip.pickup).toBe("Hà Nội");
    expect(trip.dropoff).toBe("Vinh");
  });

  it("đơn không có vé hiển thị 'Chưa có ghế' và vẫn map được", () => {
    const trip = toTrip(makeBooking({ tickets: [] }));
    expect(trip.seats).toBe("Chưa có ghế");
    expect(trip.pickup).toBe("Hà Nội");
  });

  it("suy ra trạng thái từ trạng thái đơn và trạng thái chuyến", () => {
    expect(toTrip(makeBooking({ status: "CANCELLED" })).status).toBe(
      "canceled",
    );
    expect(toTrip(makeBooking({ status: "EXPIRED" })).status).toBe("canceled");
    expect(toTrip(makeBooking({ status: "HOLDING" })).status).toBe("pending");
    expect(
      toTrip(
        makeBooking({ trip: { ...makeBooking().trip, status: "IN_PROGRESS" } }),
      ).status,
    ).toBe("ongoing");
    expect(
      toTrip(
        makeBooking({ trip: { ...makeBooking().trip, status: "COMPLETED" } }),
      ).status,
    ).toBe("done");
    expect(
      toTrip(
        makeBooking({ trip: { ...makeBooking().trip, status: "TERMINATED" } }),
      ).status,
    ).toBe("done");
    expect(
      toTrip(
        makeBooking({ trip: { ...makeBooking().trip, status: "CANCELLED" } }),
      ).status,
    ).toBe("canceled");
  });

  it("đơn đã hủy có ghi chú hoàn tiền và payNote tương ứng", () => {
    const trip = toTrip(makeBooking({ status: "CANCELLED" }));
    expect(trip.payNote).toBe("đã hủy · chưa thanh toán");
    expect(trip.alert).toMatchObject({ tone: "green", icon: "wallet" });
  });

  it("đơn hoàn thành ghi đã thanh toán tiền mặt", () => {
    const trip = toTrip(
      makeBooking({ trip: { ...makeBooking().trip, status: "COMPLETED" } }),
    );
    expect(trip.payNote).toBe("đã thanh toán tiền mặt");
  });

  it("dữ liệu ngày xấu không làm vỡ thẻ", () => {
    const trip = toTrip(
      makeBooking({
        trip: {
          ...makeBooking().trip,
          departureAt: "abc",
          expectedArrivalAt: "xyz",
        },
      }),
    );
    expect(trip.time).toBe("--:-- – --:--");
    expect(trip.duration).toBe("");
    expect(trip.dateLabel).toBe("");
  });
});

describe("companyInitials", () => {
  it("lấy chữ cái đầu và cuối của tên hãng", () => {
    expect(companyInitials("Nhà xe Phương Nam")).toBe("NN");
    expect(companyInitials("Vietravel")).toBe("V");
    expect(companyInitials("  ")).toBe("VV");
  });
});

/* FE-P01 — viewStatus do backend suy ra phải ưu tiên hơn status thô (BUG-09/FE-3). */
describe("toTrip — ưu tiên viewStatus từ API", () => {
  it("viewStatus EXPIRED thắng status HOLDING: thẻ hết hạn, không phải 'chờ xác nhận'", () => {
    const trip = toTrip(
      makeBooking({ status: "HOLDING", viewStatus: "EXPIRED" }),
    );

    expect(trip.status).toBe("canceled");
    expect(trip.statusLabel).toBe("Hết hạn giữ chỗ");
  });

  it("viewStatus BOOKED thắng status CANCELLED khi API khẳng định còn hiệu lực", () => {
    const trip = toTrip(
      makeBooking({ status: "CANCELLED", viewStatus: "BOOKED" }),
    );

    expect(trip.status).toBe("confirmed");
    expect(trip.statusLabel).toBeUndefined();
  });

  it("viewStatus BOOKED chưa thu tiền vẫn cho khách hủy vé (canCancel = true)", () => {
    const trip = toTrip(
      makeBooking({ status: "CONFIRMED", viewStatus: "BOOKED" }),
    );

    expect(trip.status).toBe("confirmed");
    expect(trip.canCancel).toBe(true);
  });

  it("viewStatus PICKED_UP → đang di chuyển; COMPLETED → hoàn thành; BOOKED → đã xác nhận", () => {
    expect(toTrip(makeBooking({ viewStatus: "PICKED_UP" })).status).toBe(
      "ongoing",
    );
    expect(toTrip(makeBooking({ viewStatus: "COMPLETED" })).status).toBe(
      "done",
    );
    expect(toTrip(makeBooking({ viewStatus: "BOOKED" })).status).toBe(
      "confirmed",
    );
  });

  it("viewStatus null fallback về status như trước", () => {
    expect(toTrip(makeBooking({ status: "HOLDING", viewStatus: null })).status).toBe(
      "pending",
    );
  });
});