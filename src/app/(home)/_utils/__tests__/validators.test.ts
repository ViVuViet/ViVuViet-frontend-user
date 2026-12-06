import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  todayISO,
  tomorrowISO,
  toISODate,
  validateBooking,
} from "../validators";

/*
 * Nhóm test biên cho validateBooking (form tìm chuyến trang chủ).
 * Pin TZ Asia/Ho_Chi_Minh + giờ cố định để không flaky theo giờ máy.
 */
describe("validators — form tìm chuyến", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("toISODate trả yyyy-MM-dd theo giờ local", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toISODate(new Date(2026, 11, 31))).toBe("2026-12-31");
  });

  it("todayISO/tomorrowISO đúng tại ranh giới năm", () => {
    expect(todayISO()).toBe("2026-01-15");
    expect(tomorrowISO()).toBe("2026-01-16");

    vi.setSystemTime(new Date("2026-12-31T23:30:00+07:00"));
    expect(todayISO()).toBe("2026-12-31");
    expect(tomorrowISO()).toBe("2027-01-01");
  });

  it("báo lỗi điểm đi khi chỉ toàn khoảng trắng", () => {
    expect(
      validateBooking({ origin: "   ", destination: "Vinh", date: "2026-01-20" }),
    ).toEqual({ field: "origin", message: "Vui lòng nhập điểm đi." });
  });

  it("báo lỗi điểm đến khi rỗng", () => {
    expect(
      validateBooking({ origin: "Hà Nội", destination: "  ", date: "2026-01-20" }),
    ).toEqual({ field: "destination", message: "Vui lòng nhập điểm đến." });
  });

  it("coi điểm đi và điểm đến giống nhau không phân biệt hoa thường/khoảng trắng", () => {
    expect(
      validateBooking({
        origin: " Hà Nội ",
        destination: "hà nội",
        date: "2026-01-20",
      }),
    ).toEqual({
      field: "destination",
      message: "Điểm đi và điểm đến cần khác nhau.",
    });
  });

  it("báo lỗi khi thiếu ngày", () => {
    expect(
      validateBooking({ origin: "Hà Nội", destination: "Vinh", date: "" }),
    ).toEqual({ field: "date", message: "Vui lòng chọn ngày đi." });
  });

  it("chấp nhận hôm nay nhưng từ chối ngày hôm qua", () => {
    expect(
      validateBooking({ origin: "Hà Nội", destination: "Vinh", date: "2026-01-15" }),
    ).toBeNull();

    expect(
      validateBooking({ origin: "Hà Nội", destination: "Vinh", date: "2026-01-14" }),
    ).toEqual({
      field: "date",
      message: "Ngày đi không hợp lệ. Vui lòng chọn từ hôm nay.",
    });
  });

  it("từ chối chuỗi ngày sai định dạng", () => {
    expect(
      validateBooking({ origin: "Hà Nội", destination: "Vinh", date: "abc" })
        ?.field,
    ).toBe("date");
  });

  it.fails(
    "BUG-CUS-01: từ chối ngày không tồn tại trên lịch (2026-02-30)",
    () => {
      // JS tự cuộn 2026-02-30 thành 2026-03-02 nên validateBooking hiện chấp nhận.
      expect(
        validateBooking({
          origin: "Hà Nội",
          destination: "Vinh",
          date: "2026-02-30",
        }),
      ).toEqual({
        field: "date",
        message: "Ngày đi không hợp lệ. Vui lòng chọn từ hôm nay.",
      });
    },
  );
});