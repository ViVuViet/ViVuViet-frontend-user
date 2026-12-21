import { describe, expect, it } from "vitest";

import { makeBooking, makeTicket } from "@/test/fixtures/bookings";

import { toTrip } from "../to-trip";

/*
 * FE-P01 — ghi chú thanh toán đọc từ dữ liệu thu tiền thật của API
 * (BUG-01/FE-1): vé bị hủy sau khi thu tiền phải hiển thị "đã thu …
 * chờ hoàn", không được hiện "chưa thanh toán".
 */
describe("toTrip — ghi chú thanh toán theo tiền đã thu (BUG-01/FE-1)", () => {
  it("đơn hủy mà đã thu tiền hiện 'Đã thu … · chờ hoàn' thay vì chưa thanh toán", () => {
    const trip = toTrip(
      makeBooking({
        status: "CANCELLED",
        viewStatus: "CANCELLED",
        tickets: [makeTicket({ paymentCollected: true, collectedAmount: 250000 })],
      }),
    );

    expect(trip.payNote).toBe("Đã thu 250.000đ · chờ hoàn");
    expect(trip.payNote).not.toContain("chưa thanh toán");
  });

  it("đơn hủy chưa thu tiền vẫn ghi 'đã hủy · chưa thanh toán'", () => {
    const trip = toTrip(makeBooking({ status: "CANCELLED" }));

    expect(trip.payNote).toBe("đã hủy · chưa thanh toán");
  });

  it("đơn đã xác nhận mà đã thu tiền hiện 'Đã thanh toán …'", () => {
    const trip = toTrip(
      makeBooking({
        status: "CONFIRMED",
        tickets: [makeTicket({ paymentCollected: true, collectedAmount: 250000 })],
      }),
    );

    expect(trip.payNote).toBe("Đã thanh toán 250.000đ");
  });

  it("đơn chờ xác nhận chưa thu tiền giữ ghi chú trả tiền mặt", () => {
    const trip = toTrip(makeBooking({ status: "HOLDING", viewStatus: "HOLDING" }));

    expect(trip.payNote).toBe("trả tiền mặt");
  });

  it("tiền thu trải trên nhiều vé được cộng dồn và định dạng kiểu Việt Nam", () => {
    const trip = toTrip(
      makeBooking({
        status: "CONFIRMED",
        tickets: [
          makeTicket({ id: "t1", seatCode: "A01", collectedAmount: 125000 }),
          makeTicket({ id: "t2", seatCode: "A02", collectedAmount: 125000 }),
        ],
      }),
    );

    expect(trip.payNote).toBe("Đã thanh toán 250.000đ");
    expect(trip.payNote).toContain("250.000đ");
  });

  it("collectedAmount null/undefined coi như chưa thu", () => {
    const trip = toTrip(
      makeBooking({
        status: "CONFIRMED",
        tickets: [makeTicket({ paymentCollected: null, collectedAmount: null })],
      }),
    );

    expect(trip.payNote).toBe("trả tiền mặt");
  });

  it("đơn hết hạn giữ chỗ ghi 'chưa thanh toán' và nhãn 'Hết hạn giữ chỗ'", () => {
    const trip = toTrip(
      makeBooking({ status: "EXPIRED", viewStatus: "EXPIRED" }),
    );

    expect(trip.payNote).toBe("chưa thanh toán");
    expect(trip.statusLabel).toBe("Hết hạn giữ chỗ");
    expect(trip.status).toBe("canceled");
  });

  it("đơn đã thu tiền không cho khách tự hủy (canCancel = false)", () => {
    const paid = toTrip(
      makeBooking({
        status: "CONFIRMED",
        tickets: [makeTicket({ paymentCollected: true, collectedAmount: 250000 })],
      }),
    );
    const unpaid = toTrip(makeBooking());

    expect(paid.canCancel).toBe(false);
    expect(unpaid.canCancel).toBe(true);
  });

  it("viewStatus lạ (không nhận diện) fallback theo trạng thái chuyến", () => {
    const trip = toTrip(
      makeBooking({
        status: "CONFIRMED",
        viewStatus: "BOOKED",
        trip: { ...makeBooking().trip, status: "IN_PROGRESS" },
      }),
    );

    expect(trip.status).toBe("ongoing");
  });
});
